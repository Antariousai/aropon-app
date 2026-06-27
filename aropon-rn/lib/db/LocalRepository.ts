import type { SyncStatus } from '@/types/schema';
import { getDatabase } from '@/lib/db/database';
import { mockRepository, MockRepository } from '@/lib/mock/MockRepository';
import type { IDataRepository, SyncState } from '@/lib/repository/types';
import { isOnline, syncEngine } from '@/lib/sync/syncEngine';
import { nowISO, todayISO, uuid } from '@/utils/bn-numerals';

function rowToBool(v: unknown) {
  return v === 1 || v === true;
}

/** LocalRepository wraps SQLite with MockRepository fallback for dev */
export class LocalRepository implements IDataRepository {
  private fallback = mockRepository;
  private syncState: SyncState = 'offline';
  private ready = false;

  async init() {
    await getDatabase();
    this.ready = true;
    if (await isOnline()) {
      this.syncState = 'online';
      try {
        await syncEngine();
      } catch {
        this.syncState = 'pending';
      }
    }
  }

  private async db() {
    if (!this.ready) await this.init();
    return getDatabase();
  }

  async getProfile(userId: string) {
    const db = await this.db();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM profiles WHERE user_id = ? AND deleted_at IS NULL',
      [userId],
    );
    if (!row) return this.fallback.getProfile(userId);
    return this.mapProfile(row);
  }

  async upsertProfile(p: Parameters<IDataRepository['upsertProfile']>[0]) {
    const db = await this.db();
    const existing = await this.getProfile(p.user_id);
    const profile = {
      id: existing?.id ?? uuid(),
      user_id: p.user_id,
      language: p.language ?? 'bn',
      full_name: p.full_name ?? null,
      phone: p.phone ?? null,
      created_at: existing?.created_at ?? nowISO(),
      updated_at: nowISO(),
      deleted_at: null,
    };
    await db.runAsync(
      `INSERT OR REPLACE INTO profiles (id, user_id, language, full_name, phone, created_at, updated_at, deleted_at, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL, 'pending')`,
      [
        profile.id,
        profile.user_id,
        profile.language,
        profile.full_name,
        profile.phone,
        profile.created_at,
        profile.updated_at,
      ],
    );
    return profile;
  }

  async getBusinesses(ownerId: string) {
    const db = await this.db();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM businesses WHERE owner_id = ? AND deleted_at IS NULL',
      [ownerId],
    );
    if (rows.length === 0) return this.fallback.getBusinesses(ownerId);
    return rows.map((r) => this.mapBusiness(r));
  }

  async getBusiness(id: string) {
    const db = await this.db();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM businesses WHERE id = ? AND deleted_at IS NULL',
      [id],
    );
    if (!row) return this.fallback.getBusiness(id);
    return this.mapBusiness(row);
  }

  async createBusiness(ownerId: string, input: Parameters<IDataRepository['createBusiness']>[1]) {
    const biz = await this.fallback.createBusiness(ownerId, input);
    const db = await this.db();
    await db.runAsync(
      `INSERT OR REPLACE INTO businesses (id, owner_id, name, owner_name, business_type, district, logo_url, reminder_sms_template, cash_in_hand, created_at, updated_at, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        biz.id,
        biz.owner_id,
        biz.name,
        biz.owner_name,
        biz.business_type,
        biz.district,
        biz.logo_url,
        biz.reminder_sms_template,
        biz.cash_in_hand,
        biz.created_at,
        biz.updated_at,
      ],
    );
    this.syncState = 'pending';
    return biz;
  }

  async updateBusiness(id: string, patch: Parameters<IDataRepository['updateBusiness']>[1]) {
    const biz = await this.fallback.updateBusiness(id, patch);
    const db = await this.db();
    await db.runAsync(
      `UPDATE businesses SET name=?, owner_name=?, district=?, logo_url=?, cash_in_hand=?, updated_at=?, sync_status='pending' WHERE id=?`,
      [biz.name, biz.owner_name, biz.district, biz.logo_url, biz.cash_in_hand, nowISO(), id],
    );
    this.syncState = 'pending';
    return biz;
  }

  async getParties(businessId: string, type?: Parameters<IDataRepository['getParties']>[1]) {
    return this.fallback.getParties(businessId, type);
  }

  async getParty(id: string) {
    return this.fallback.getParty(id);
  }

  async createParty(input: Parameters<IDataRepository['createParty']>[0]) {
    const party = await this.fallback.createParty(input);
    await this.persistParty(party);
    return party;
  }

  async updateParty(id: string, patch: Parameters<IDataRepository['updateParty']>[1]) {
    const party = await this.fallback.updateParty(id, patch);
    await this.persistParty(party);
    return party;
  }

  private async persistParty(party: Awaited<ReturnType<MockRepository['createParty']>>) {
    const db = await this.db();
    await db.runAsync(
      `INSERT OR REPLACE INTO parties (id, business_id, name, phone, type, balance, last_activity_at, notes, created_at, updated_at, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        party.id,
        party.business_id,
        party.name,
        party.phone,
        party.type,
        party.balance,
        party.last_activity_at,
        party.notes,
        party.created_at,
        party.updated_at,
      ],
    );
    this.syncState = 'pending';
  }

  async getProducts(businessId: string) {
    return this.fallback.getProducts(businessId);
  }

  async getProduct(id: string) {
    return this.fallback.getProduct(id);
  }

  async createProduct(businessId: string, data: Parameters<IDataRepository['createProduct']>[1]) {
    const p = await this.fallback.createProduct(businessId, data);
    const db = await this.db();
    await db.runAsync(
      `INSERT OR REPLACE INTO products (id, business_id, category_id, name, unit, qty, low_stock_threshold, cost_price, sell_price, icon_key, created_at, updated_at, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        p.id,
        p.business_id,
        p.category_id,
        p.name,
        p.unit,
        p.qty,
        p.low_stock_threshold,
        p.cost_price,
        p.sell_price,
        p.icon_key,
        p.created_at,
        p.updated_at,
      ],
    );
    this.syncState = 'pending';
    return p;
  }

  async updateProduct(id: string, patch: Parameters<IDataRepository['updateProduct']>[1]) {
    const p = await this.fallback.updateProduct(id, patch);
    await this.createProduct(p.business_id, p);
    return p;
  }

  async getTransactions(businessId: string, partyId?: string) {
    return this.fallback.getTransactions(businessId, partyId);
  }

  async createTransaction(input: Parameters<IDataRepository['createTransaction']>[0]) {
    const tx = await this.fallback.createTransaction(input);
    const db = await this.db();
    await db.runAsync(
      `INSERT OR REPLACE INTO transactions (id, business_id, party_id, type, amount, payment_method, is_credit, note, transaction_date, running_balance, created_at, updated_at, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        tx.id,
        tx.business_id,
        tx.party_id,
        tx.type,
        tx.amount,
        tx.payment_method,
        tx.is_credit ? 1 : 0,
        tx.note,
        tx.transaction_date,
        tx.running_balance,
        tx.created_at,
        tx.updated_at,
      ],
    );
    this.syncState = 'pending';
    return tx;
  }

  async getLoans(businessId: string, status?: Parameters<IDataRepository['getLoans']>[1]) {
    return this.fallback.getLoans(businessId, status);
  }

  async payInstallment(loanId: string, amount: number) {
    return this.fallback.payInstallment(loanId, amount);
  }

  async getDayCloses(businessId: string) {
    return this.fallback.getDayCloses(businessId);
  }

  async createDayClose(
    businessId: string,
    expected: number,
    counted: number,
    note?: string,
  ) {
    const dc = await this.fallback.createDayClose(businessId, expected, counted, note);
    const db = await this.db();
    await db.runAsync(
      `INSERT OR REPLACE INTO day_closes (id, business_id, close_date, expected_cash, counted_cash, difference, is_locked, note, created_at, updated_at, sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        dc.id,
        dc.business_id,
        dc.close_date,
        dc.expected_cash,
        dc.counted_cash,
        dc.difference,
        dc.is_locked ? 1 : 0,
        dc.note,
        dc.created_at,
        dc.updated_at,
      ],
    );
    this.syncState = 'pending';
    return dc;
  }

  async isDayLocked(businessId: string, date: string) {
    return this.fallback.isDayLocked(businessId, date);
  }

  async getDashboard(businessId: string) {
    return this.fallback.getDashboard(businessId);
  }

  async getReport(businessId: string, _rangeDays?: number) {
    return this.fallback.getReport(businessId);
  }

  async getLearningItems() {
    return this.fallback.getLearningItems();
  }

  getSyncState(): SyncState {
    return this.syncState;
  }

  async syncNow() {
    if (await isOnline()) {
      await syncEngine();
      this.syncState = 'online';
    } else {
      this.syncState = 'offline';
    }
  }

  async setLanguage(lang: Parameters<NonNullable<IDataRepository['setLanguage']>>[0]) {
    return this.fallback.setLanguage!(lang);
  }

  async getLanguage() {
    return this.fallback.getLanguage!();
  }

  private mapProfile(row: Record<string, unknown>) {
    return {
      id: row.id as string,
      user_id: row.user_id as string,
      language: row.language as 'bn' | 'en',
      full_name: row.full_name as string | null,
      phone: row.phone as string | null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      deleted_at: row.deleted_at as string | null,
    };
  }

  private mapBusiness(row: Record<string, unknown>) {
    return {
      id: row.id as string,
      owner_id: row.owner_id as string,
      name: row.name as string,
      owner_name: row.owner_name as string,
      business_type: row.business_type as 'grocery',
      district: row.district as string,
      logo_url: row.logo_url as string | null,
      reminder_sms_template: row.reminder_sms_template as string,
      cash_in_hand: row.cash_in_hand as number,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      deleted_at: row.deleted_at as string | null,
    };
  }
}

export const localRepository = new LocalRepository();
