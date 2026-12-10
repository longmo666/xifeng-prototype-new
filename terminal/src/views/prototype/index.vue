<template>
  <div class="terminal-prototype">
    <iframe
      title="终端小程序原型"
      src="./prototype/terminal/index.html?miniapp=terminal"
      loading="eager"
    />
  </div>
</template>

<style scoped>
.terminal-prototype,
.terminal-prototype iframe {
  width: 100%;
}

.terminal-prototype {
  height: 100%;
  overflow: hidden;
  background: #f7f8f6;
}

.terminal-prototype iframe {
  display: block;
  height: 100%;
  border: 0;
}
</style>
