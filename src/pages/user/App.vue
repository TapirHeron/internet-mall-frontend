<template>
  <div class="user-layout">
    <div class="card-container">
      <router-view />
    </div>
  </div>
</template>

<style>
body { margin: 0; padding: 0; background-color: #f0f2f5; }
.user-layout {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #019ec4; /* 保持与主应用一致的风格 */
}
.card-container {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.title { text-align: center; margin-bottom: 30px; color: #333; }
</style>