```yaml
layout: talk
title: push 和 splice
section: 日志系统
view: quote
clicks: 0
paragraphs:
  - 注：知名的小程序转换框架Taro，也是基于这个原理，用 React Reconciler 做中转监听虚拟dom变更，将操作翻译成push和splice从而在各小程序平台上运行
  - 笔者之前也做过类似的尝试
links:
  - label: Taro
    url: https://docs.taro.zone/docs/platform-plugin/reconciler
  - label: 笔者之前也做过类似的尝试
    url: https://www.yaozeyuan.online/2021/11/08/2021/11/03-%E5%B0%8F%E7%A8%8B%E5%BA%8F%E6%9E%B6%E6%9E%84%E5%AE%9E%E7%8E%B0%E4%B8%AD%E7%9A%84%E5%85%B3%E9%94%AE%E9%97%AE%E9%A2%98%E5%8F%8A%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88/03-%E5%B0%8F%E7%A8%8B%E5%BA%8F%E6%9E%B6%E6%9E%84%E5%AE%9E%E7%8E%B0%E4%B8%AD%E7%9A%84%E5%85%B3%E9%94%AE%E9%97%AE%E9%A2%98%E5%8F%8A%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88/#%E7%AC%AC%E4%B8%89%E5%B1%82%E6%80%9D%E8%80%83-%E7%9B%B4%E6%8E%A5%E4%BD%BF%E7%94%A8-React-%E4%BD%9C%E4%B8%BA%E5%B0%8F%E7%A8%8B%E5%BA%8F%E7%95%8C%E9%9D%A2%E5%B1%95%E7%A4%BA%E6%96%B9%E6%A1%88
  - label: 微信公众号版本
    url: https://mp.weixin.qq.com/s/P-djmkyB7urFjjUQQyvf0A
```

<!--
注：知名的小程序转换框架Taro，也是基于这个原理，用 React Reconciler 做中转监听虚拟dom变更，将操作翻译成push和splice从而在各小程序平台上运行

<https://docs.taro.zone/docs/platform-plugin/reconciler>

笔者之前也做过类似的尝试

<https://www.yaozeyuan.online/2021/11/08/2021/11/03-%E5%B0%8F%E7%A8%8B%E5%BA%8F%E6%9E%B6%E6%9E%84%E5%AE%9E%E7%8E%B0%E4%B8%AD%E7%9A%84%E5%85%B3%E9%94%AE%E9%97%AE%E9%A2%98%E5%8F%8A%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88/03-%E5%B0%8F%E7%A8%8B%E5%BA%8F%E6%9E%B6%E6%9E%84%E5%AE%9E%E7%8E%B0%E4%B8%AD%E7%9A%84%E5%85%B3%E9%94%AE%E9%97%AE%E9%A2%98%E5%8F%8A%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88/#%E7%AC%AC%E4%B8%89%E5%B1%82%E6%80%9D%E8%80%83-%E7%9B%B4%E6%8E%A5%E4%BD%BF%E7%94%A8-React-%E4%BD%9C%E4%B8%BA%E5%B0%8F%E7%A8%8B%E5%BA%8F%E7%95%8C%E9%9D%A2%E5%B1%95%E7%A4%BA%E6%96%B9%E6%A1%88>

微信公众号版本

<https://mp.weixin.qq.com/s/P-djmkyB7urFjjUQQyvf0A>
-->
