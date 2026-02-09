<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { NInput, NSelect, NButton, NFormItem } from 'naive-ui'
import { useAccountsStore } from '@/stores/accounts'
import type { AccountForm, RecordType } from '@/types/account'
import {
  RECORD_TYPES,
  LABEL_MAX_LENGTH,
  LOGIN_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
} from '@/types/account'

const props = defineProps<{ accountId: string }>()
const store = useAccountsStore()

const draft = ref<AccountForm | null>(null)

const form = computed(() => {
  if (draft.value) return draft.value
  return store.getFormById(props.accountId)
})

function initDraft() {
  const f = store.getFormById(props.accountId)
  if (f) draft.value = { ...f }
}

function clearDraft() {
  draft.value = null
}

watch(
  () => props.accountId,
  () => {
    draft.value = null
  }
)

const typeOptions = RECORD_TYPES.map((t) => ({ label: t, value: t }))
const isLocal = computed(() => form.value?.recordType === 'Локальная')

const errors = ref<{
  label?: boolean
  login?: boolean
  password?: boolean
}>({})

function validate(): boolean {
  const f = form.value
  if (!f) return false
  const next: typeof errors.value = {}
  if (f.label.length > LABEL_MAX_LENGTH) next.label = true
  if (!f.login.trim()) next.login = true
  else if (f.login.length > LOGIN_MAX_LENGTH) next.login = true
  if (isLocal.value) {
    if (!f.password) next.password = true
    else if (f.password.length > PASSWORD_MAX_LENGTH) next.password = true
  }
  errors.value = next
  return Object.keys(next).length === 0
}

function save() {
  const f = form.value
  if (!f) return
  if (!validate()) return
  store.updateAccount(f)
  clearDraft()
}

function onLabelBlur() {
  if (!form.value) return
  if (!draft.value) initDraft()
  if (draft.value) draft.value.label = form.value.label
  save()
}

function onLoginBlur() {
  if (!form.value) return
  if (!draft.value) initDraft()
  if (draft.value) draft.value.login = form.value.login
  save()
}

function onPasswordBlur() {
  if (!form.value) return
  if (!draft.value) initDraft()
  if (draft.value) draft.value.password = form.value.password
  save()
}

function onTypeChange(value: RecordType) {
  if (!form.value) return
  if (!draft.value) initDraft()
  if (draft.value) {
    draft.value.recordType = value
    if (value === 'LDAP') draft.value.password = ''
  }
  save()
}

function updateDraftField<K extends keyof AccountForm>(key: K, value: AccountForm[K]) {
  if (!draft.value) initDraft()
  if (draft.value) draft.value[key] = value
}

function onDelete() {
  store.removeAccount(props.accountId)
}
</script>

<template>
  <div v-if="form" class="account-row">
    <div class="form-row form-row--fields">
      <div>
        <NFormItem
          :validation-status="errors.label ? 'error' : undefined"
          :feedback="errors.label ? `Максимум ${LABEL_MAX_LENGTH} символов` : undefined"
        >
          <NInput
            :value="form.label"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 4 }"
            :maxlength="LABEL_MAX_LENGTH"
            placeholder="Значение"
            size="medium"
            :class="{ 'input-invalid': errors.label }"
            @update:value="(v: string) => updateDraftField('label', v)"
            @blur="onLabelBlur"
          />
        </NFormItem>
      </div>
      <div>
        <NFormItem :validation-status="errors.login ? 'error' : undefined">
          <NSelect
            :value="form.recordType"
            :options="typeOptions"
            size="medium"
            @update:value="onTypeChange"
          />
        </NFormItem>
      </div>
      <div class="login-cell" :class="{ 'login-cell--ldap': !isLocal }">
        <NFormItem
          :validation-status="errors.login ? 'error' : undefined"
          :feedback="errors.login ? 'Обязательное поле, макс. 100 символов' : undefined"
        >
          <NInput
            :value="form.login"
            :maxlength="LOGIN_MAX_LENGTH"
            placeholder="Значение"
            size="medium"
            :class="{ 'input-invalid': errors.login }"
            @update:value="(v: string) => updateDraftField('login', v)"
            @blur="onLoginBlur"
          />
        </NFormItem>
      </div>
      <div v-if="isLocal" class="password-cell">
        <NFormItem
          :validation-status="errors.password ? 'error' : undefined"
          :feedback="errors.password ? 'Обязательное поле, макс. 100 символов' : undefined"
        >
          <NInput
            :value="form.password"
            type="password"
            show-password-on="click"
            :maxlength="PASSWORD_MAX_LENGTH"
            placeholder="Значение"
            size="medium"
            :class="{ 'input-invalid': errors.password }"
            @update:value="(v: string) => updateDraftField('password', v)"
            @blur="onPasswordBlur"
          />
        </NFormItem>
      </div>
      <div class="delete-cell">
        <NButton type="error" quaternary circle size="medium" @click="onDelete" title="Удалить" class="delete-btn">
          <span class="delete-btn__icon" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </span>
        </NButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-cell--ldap {
  grid-column: span 2;
}
.delete-cell {
  display: flex;
  align-items: center;
  align-self: center;
}
.delete-btn__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.delete-btn__icon svg {
  display: block;
}
</style>
