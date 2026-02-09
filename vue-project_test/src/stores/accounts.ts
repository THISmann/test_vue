/**
 * Accounts Store (Pinia)
 *
 * Manages the list of user accounts with persistence to localStorage.
 * Uses two representations:
 * - StoredAccount: persisted format (label as array of { text }, password null for LDAP)
 * - AccountForm: UI/edit format (label as semicolon-separated string)
 */
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { StoredAccount, AccountForm, LabelItem } from '@/types/account'

const STORAGE_KEY = 'accounts-form-vue'

/**
 * Converts raw label string (e.g. "tag1; tag2; tag3") into stored format:
 * [{ text: "tag1" }, { text: "tag2" }, { text: "tag3" }]
 * Splits by semicolon, trims each part, filters empty values.
 */
function parseLabel(raw: string): LabelItem[] {
  if (!raw.trim()) return []
  return raw
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((text) => ({ text }))
}

/**
 * Converts form data (UI state) into stored format for persistence.
 * - Label: parsed from string to array of { text }
 * - Password: stored as null when recordType is LDAP (no password needed)
 */
function toStored(form: AccountForm): StoredAccount {
  const isLocal = form.recordType === 'Локальная'
  return {
    id: form.id,
    label: parseLabel(form.label),
    recordType: form.recordType,
    login: form.login.trim(),
    password: isLocal ? form.password : null,
  }
}

/**
 * Converts stored format back to form format for editing in the UI.
 * - Label: joined from array to "text1; text2; text3"
 * - Password: defaults to empty string when null (LDAP)
 */
function toForm(stored: StoredAccount): AccountForm {
  return {
    id: stored.id,
    label: stored.label.map((l) => l.text).join('; '),
    recordType: stored.recordType,
    login: stored.login,
    password: stored.password ?? '',
  }
}

/** Generates a unique ID for new accounts (timestamp + random suffix). */
function generateId(): string {
  return `acc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

/** Loads accounts from localStorage. Returns empty array if missing or invalid. */
function loadFromStorage(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as StoredAccount[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/** Saves accounts to localStorage whenever they change. */
function saveToStorage(items: StoredAccount[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore quota exceeded or private mode
  }
}

export const useAccountsStore = defineStore('accounts', () => {
  // Initial state: load from localStorage on app start
  const items = ref<StoredAccount[]>(loadFromStorage())

  // Persistence: sync to localStorage on any change (add, update, remove)
  watch(items, (val) => saveToStorage(val), { deep: true })

  const accounts = computed(() => items.value)

  /** Adds a new empty account row. Default type is "Локальная" (Local). */
  function addAccount(): string {
    const id = generateId()
    items.value.push({
      id,
      label: [],
      recordType: 'Локальная',
      login: '',
      password: '',
    })
    return id
  }

  /** Updates an existing account from form data. Converts form → stored format. */
  function updateAccount(form: AccountForm): void {
    const idx = items.value.findIndex((a) => a.id === form.id)
    if (idx === -1) return
    items.value[idx] = toStored(form)
  }

  /** Removes an account by id. */
  function removeAccount(id: string): void {
    items.value = items.value.filter((a) => a.id !== id)
  }

  /** Returns account in form format for editing. Used by AccountRow to bind inputs. */
  function getFormById(id: string): AccountForm | undefined {
    const stored = items.value.find((a) => a.id === id)
    return stored ? toForm(stored) : undefined
  }

  return {
    accounts,
    addAccount,
    updateAccount,
    removeAccount,
    getFormById,
    toForm,
    toStored,
  }
})
