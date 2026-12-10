<template>
  <div>
    <BrandHeader />
    <main class="wrap directory">
      <div class="section-label">WORKSPACE</div>
      <div class="heading">
        <h1>应用入口</h1><span class="count">共 {{ entries.length }} 个应用</span>
      </div>
      <nav aria-label="应用入口" class="entries">
        <a v-for="(entry, i) in entries" :key="entry.key" :href="entry.key + '.html'"
          class="entry" :class="'entry-' + entry.key" :aria-label="entry.name">
          <span class="entry-top" aria-hidden="true">
            <span class="symbol"><img :src="'assets/' + entry.icon + '.svg'" alt=""></span>
            <span class="serial">0{{ i + 1 }}</span>
          </span>
          <span class="entry-bottom">
            <span><strong>{{ entry.name }}</strong><small lang="en">{{ entry.en }}</small></span>
            <img class="arrow" src="assets/arrow-right.svg" alt="">
          </span>
        </a>
      </nav>
    </main>
  </div>
</template>

<script>
import BrandHeader from '@shared/components/BrandHeader.vue';
import entries from './entries';

export default {
  name: 'PortalHome',
  components: { BrandHeader },
  data: () => ({ entries }),
};
</script>
