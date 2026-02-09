<script setup lang="ts">
import { useAccountsStore } from '@/stores/accounts'
import AccountRow from '@/components/AccountRow.vue'
import { NButton } from 'naive-ui'

const store = useAccountsStore()

function addAccount() {
  store.addAccount()
}
</script>

<template>
  <div class="page-header">
    <h1 class="page-title">Учетные записи</h1>
    <NButton class="add-btn add-btn--icon" quaternary @click="addAccount" title="Добавить учётную запись">
      +
    </NButton>
  </div>

  <div class="form-card">
    <div class="hint-banner">
      <span class="hint-banner__icon" aria-hidden="true">?</span>
      <p class="hint-banner__text">
        Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;
      </p>
    </div>

    <div class="row-header">
      <span class="list-label">Метки</span>
      <span class="list-label">Тип записи</span>
      <span class="list-label">Логин</span>
      <span class="list-label">Пароль</span>
      <span class="list-label list-label--action" />
    </div>

    <AccountRow
      v-for="account in store.accounts"
      :key="account.id"
      :account-id="account.id"
    />
  </div>
</template>
