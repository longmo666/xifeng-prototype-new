<template>
  <div class="footer">
    <div class="footer-list">
      <div class="footer-list-text">底部</div>
      <div class="footer-list-text">底部</div>
      <div class="footer-list-text">底部</div>
    </div>
    <div class="footer-list">
      <div class="footer-list-text">Copyright&copy;2020</div>
    </div>
  </div>
</template>

<script>
export default {

};
</script>
<style lang="less">
  .footer{
    width: 100%;
    // height: 60px;
    // font-size: 0.8rem;
    // margin-top: 10px;
    // text-align: center;
    color: #666666;
    box-sizing: border-box;
    &-list{
      display: flex;
      align-items: center;
      justify-content: center;
      &-text{
        padding: 0 10px;
      }
    }
  }
</style>
