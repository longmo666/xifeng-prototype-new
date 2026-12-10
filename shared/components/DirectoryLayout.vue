<template>
  <div>
    <BrandHeader />
    <main class="wrap directory" :class="{ 'directory-immersive': immersive }">
      <nav class="breadcrumb" aria-label="当前位置">
        <a href="index.html">应用入口</a><span aria-hidden="true">/</span>
        <router-link v-if="section" to="/">{{ label }}</router-link>
        <span v-else aria-current="page">{{ label }}</span>
        <template v-if="section">
          <span aria-hidden="true">/</span><span aria-current="page">{{ section }}</span>
        </template>
      </nav>
      <div v-if="!immersive" class="heading"><h1>{{ section || label }}</h1></div>
      <section v-if="section" :aria-label="section"><router-view /></section>
      <nav v-else class="resource-list" :class="'entry-' + theme" aria-label="栏目入口">
        <router-link v-for="item in entries" :key="item.path" :to="item.path">
          <span class="symbol"><img :src="'assets/' + item.meta.icon + '.svg'" alt=""></span>
          <strong>{{ item.meta.title }}</strong><img class="arrow" src="assets/arrow-right.svg" alt="">
        </router-link>
      </nav>
    </main>
  </div>
</template>

<script>
import BrandHeader from './BrandHeader.vue';

export default {
  name: 'DirectoryLayout',
  components: { BrandHeader },
  props: {
    label: { type: String, required: true },
    theme: { type: String, required: true },
    entries: { type: Array, required: true },
  },
  computed: {
    section() { return this.$route.meta.title; },
    immersive() { return Boolean(this.$route.meta.immersive); },
  },
  watch: {
    section: {
      immediate: true,
      handler(title) {
        document.title = [title, this.label, '西凤 CRM'].filter(Boolean).join(' | ');
      },
    },
  },
};
</script>

<style scoped>
.directory-immersive {
  width: 100%;
  padding-block: 0;
}

.directory-immersive > section {
  height: calc(100vh - 124px);
  overflow: hidden;
}

.directory-immersive > .breadcrumb {
  height: 44px;
  margin: 0;
  padding-inline: 24px;
  border-bottom: 1px solid #daddd7;
  background: #fff;
}

@media (max-width: 640px) {
  .directory-immersive > section {
    height: calc(100vh - 108px);
  }

  .directory-immersive > .breadcrumb {
    padding-inline: 18px;
  }
}
</style>
