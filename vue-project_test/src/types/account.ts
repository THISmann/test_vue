/** Record type: LDAP hides password (stored as null), Локальная shows and stores password */
export type RecordType = 'LDAP' | 'Локальная'

/** Stored label: array of { text: string } from "a;b;c" */
export interface LabelItem {
  text: string
}

/** Account as stored in Pinia (label is array) */
export interface StoredAccount {
  id: string
  label: LabelItem[]
  recordType: RecordType
  login: string
  password: string | null
}

/** Account as edited in form (label is raw string) */
export interface AccountForm {
  id: string
  label: string
  recordType: RecordType
  login: string
  password: string
}

export const RECORD_TYPES: RecordType[] = ['LDAP', 'Локальная']

export const LABEL_MAX_LENGTH = 50
export const LOGIN_MAX_LENGTH = 100
export const PASSWORD_MAX_LENGTH = 100
