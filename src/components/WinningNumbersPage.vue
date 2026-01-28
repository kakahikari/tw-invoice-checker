<script lang="ts" setup>
import { ref, computed } from 'nativescript-vue'
import { Frame, Dialogs, isAndroid } from '@nativescript/core'
import { useTheme } from '../theme'
import { themeColors, getColor, getButtonColors } from '../colors'
import { useWinningNumbers } from '../composables/useWinningNumbers'

// Props 定義
const props = defineProps<{
  initialPeriodIndex?: number
}>()

// 使用全域主題狀態
const { isDarkMode } = useTheme()

// 主題背景色 (NativeScript 元件必須用 :backgroundColor 屬性)
const primaryBgColor = computed(() =>
  getColor(themeColors.primary, isDarkMode.value),
)
const secondaryBgColor = computed(() =>
  getColor(themeColors.secondary, isDarkMode.value),
)
const actionBarColors = computed(() =>
  getButtonColors(themeColors.actionBar, isDarkMode.value),
)
const buttonColors = computed(() =>
  getButtonColors(themeColors.keyNormal, isDarkMode.value),
)

// 取得開獎號碼資料
const {
  winningNumbers,
  isLoading,
  error,
  updateWinningNumbers,
  currentPeriodIndex,
} = useWinningNumbers()

// 頁面內部的期數索引（初始值從 props 或全域狀態取得）
const localPeriodIndex = ref(
  props.initialPeriodIndex ?? currentPeriodIndex.value,
)

// 當前期數資料
const currentPeriod = computed(() => {
  if (!winningNumbers.value || winningNumbers.value.length === 0) return null
  return winningNumbers.value[localPeriodIndex.value]
})

// 是否可以切換期數
const canTogglePeriod = computed(() => {
  return winningNumbers.value && winningNumbers.value.length > 1
})

// 另一期的月份文字
const otherPeriodMonths = computed(() => {
  if (!canTogglePeriod.value) return ''
  const otherIndex = localPeriodIndex.value === 0 ? 1 : 0
  return winningNumbers.value[otherIndex]?.months ?? ''
})

// 將號碼分為前5碼和後3碼（用於頭獎顯示紅色後三碼）
function splitNumber(num: string): { front: string; last: string } {
  return {
    front: num.slice(0, 5),
    last: num.slice(5),
  }
}

// 切換期數
function togglePeriod() {
  if (canTogglePeriod.value) {
    localPeriodIndex.value = localPeriodIndex.value === 0 ? 1 : 0
    // 同步更新全域狀態
    currentPeriodIndex.value = localPeriodIndex.value
  }
}

// 更新開獎號碼
async function onUpdatePress() {
  const updateResult = await updateWinningNumbers(true)

  if (updateResult.success) {
    await Dialogs.alert({
      title: updateResult.updated ? '更新成功' : '開獎號碼已是最新',
      message: updateResult.message,
      okButtonText: '確定',
    })
  }
}

// 返回
function goBack() {
  Frame.goBack()
}
</script>

<template>
  <Page
    :class="{ 'ns-dark': isDarkMode }"
    :backgroundColor="primaryBgColor"
    statusBarStyle="light"
  >
    <ActionBar
      title="開獎號碼"
      :backgroundColor="actionBarColors.bg"
      :color="actionBarColors.text"
    >
      <!-- 分開處理平台 (nativescript-vue#1052) -->
      <NavigationButton
        v-if="isAndroid"
        android.systemIcon="ic_menu_back"
        @tap="goBack"
      />
      <NavigationButton v-else text="返回" @tap="goBack" />
    </ActionBar>

    <GridLayout rows="auto, *, auto">
      <!-- 頂部資訊區 (綠色背景) -->
      <StackLayout row="0" class="pb-2 pt-2">
        <template v-if="!isLoading && !error && currentPeriod">
          <!-- 期數標題 -->
          <Label
            :text="currentPeriod.months"
            class="text-center text-2xl font-bold mb-1 text-white"
          />
          <!-- 兌獎期限 -->
          <Label
            :text="`兌獎期限：${currentPeriod.redemptionDate}`"
            class="text-center text-sm mb-2 text-white opacity-90"
          />
        </template>
      </StackLayout>

      <!-- 內容區 (淺色背景) -->
      <GridLayout
        row="1"
        :backgroundColor="secondaryBgColor"
        style="border-top-left-radius: 20; border-top-right-radius: 20"
      >
        <ScrollView>
          <StackLayout class="p-4 pt-6">
            <!-- 載入中 -->
            <Label
              v-if="isLoading"
              text="載入中..."
              class="text-center text-lg mt-4"
              :color="isDarkMode ? '#d1d5db' : '#334155'"
            />

            <!-- 錯誤訊息 -->
            <Label
              v-else-if="error"
              :text="`錯誤：${error}`"
              class="text-center text-lg mt-4"
              color="#ef4444"
            />

            <!-- 無資料 -->
            <Label
              v-else-if="!currentPeriod"
              text="暫無開獎號碼資料"
              class="text-center text-lg mt-4"
              :color="isDarkMode ? '#d1d5db' : '#334155'"
            />

            <!-- 開獎號碼內容 -->
            <StackLayout v-else>
              <!-- 特別獎 -->
              <StackLayout
                :backgroundColor="isDarkMode ? '#1e293b' : '#ffffff'"
                class="rounded-lg p-4 mb-3"
              >
                <Label
                  text="特別獎（1000萬元）"
                  class="text-center text-xl font-bold mb-2"
                  :color="isDarkMode ? '#facc15' : '#d97706'"
                />
                <Label
                  :text="currentPeriod.specialPrize"
                  class="text-center text-3xl font-bold"
                  :color="isDarkMode ? '#ffffff' : '#1e293b'"
                />
              </StackLayout>

              <!-- 特獎 -->
              <StackLayout
                :backgroundColor="isDarkMode ? '#1e293b' : '#ffffff'"
                class="rounded-lg p-4 mb-3"
              >
                <Label
                  text="特獎（200萬元）"
                  class="text-center text-xl font-bold mb-2"
                  :color="isDarkMode ? '#fb923c' : '#ea580c'"
                />
                <Label
                  :text="currentPeriod.grandPrize"
                  class="text-center text-3xl font-bold"
                  :color="isDarkMode ? '#ffffff' : '#1e293b'"
                />
              </StackLayout>

              <!-- 頭獎 -->
              <StackLayout
                :backgroundColor="isDarkMode ? '#1e293b' : '#ffffff'"
                class="rounded-lg p-4 mb-3"
              >
                <Label
                  text="頭獎（20萬元）"
                  class="text-center text-xl font-bold mb-2"
                  :color="isDarkMode ? '#4ade80' : '#16a34a'"
                />
                <!-- 頭獎號碼：前5碼正常色，後3碼紅色 -->
                <StackLayout
                  v-for="(prize, index) in currentPeriod.firstPrize"
                  :key="index"
                  orientation="horizontal"
                  horizontalAlignment="center"
                  class="mb-1"
                >
                  <Label
                    :text="splitNumber(prize).front"
                    class="text-3xl font-bold"
                    :color="isDarkMode ? '#ffffff' : '#1e293b'"
                  />
                  <Label
                    :text="splitNumber(prize).last"
                    class="text-3xl font-bold"
                    color="#ef4444"
                  />
                </StackLayout>
              </StackLayout>

              <!-- 增頒六獎 -->
              <StackLayout
                v-if="currentPeriod.additionalSixthPrize.length > 0"
                :backgroundColor="isDarkMode ? '#1e293b' : '#ffffff'"
                class="rounded-lg p-4 mb-3"
              >
                <Label
                  text="增頒六獎（200元）"
                  class="text-center text-xl font-bold mb-2"
                  :color="isDarkMode ? '#60a5fa' : '#2563eb'"
                />
                <StackLayout
                  orientation="horizontal"
                  horizontalAlignment="center"
                  class="flex-wrap"
                >
                  <Label
                    v-for="(prize, index) in currentPeriod.additionalSixthPrize"
                    :key="index"
                    :text="prize"
                    class="text-2xl font-bold mr-4 mb-1"
                    color="#ef4444"
                  />
                </StackLayout>
              </StackLayout>
            </StackLayout>
          </StackLayout>
        </ScrollView>
      </GridLayout>

      <!-- 底部按鈕區 -->
      <GridLayout
        row="2"
        :columns="canTogglePeriod ? '*, *' : '*'"
        class="p-4"
        :backgroundColor="secondaryBgColor"
      >
        <!-- 切換期數按鈕 -->
        <Button
          v-if="canTogglePeriod"
          col="0"
          :text="`切換至 ${otherPeriodMonths}`"
          class="text-base font-bold rounded-lg mr-2"
          height="50"
          :backgroundColor="buttonColors.bg"
          :color="buttonColors.text"
          @tap="togglePeriod"
        />

        <!-- 更新按鈕 -->
        <Button
          :col="canTogglePeriod ? 1 : 0"
          text="更新號碼"
          class="text-base font-bold rounded-lg"
          :class="{ 'ml-2': canTogglePeriod }"
          height="50"
          :backgroundColor="buttonColors.bg"
          :color="buttonColors.text"
          :isEnabled="!isLoading"
          @tap="onUpdatePress"
        />
      </GridLayout>
    </GridLayout>
  </Page>
</template>
