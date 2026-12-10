<template>
  <div class="dealer-prototype">
    <iframe
      title="经销商小程序原型"
      src="./prototype/dealer/index.html?miniapp=dealer"
      loading="eager"
    />
  </div>
</template>

<style scoped>
.dealer-prototype,
.dealer-prototype iframe {
  width: 100%;
}

.dealer-prototype {
  height: 100%;
  overflow: hidden;
  background: #f7f8f6;
}

.dealer-prototype iframe {
  display: block;
  height: 100%;
  border: 0;
}
</style>
