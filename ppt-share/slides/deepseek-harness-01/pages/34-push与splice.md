```yaml
layout: talk
title: "实际执行: push 和 splice"
section: 日志系统
view: quote
clicks: 0
paragraphs:
  - 小程序转换框架Taro，也是基于这个原理
  - 借助 React Reconciler 做中转，通过监听用户代码中的虚拟dom变更事件，将操作翻译成小程序中的push和splice，从而在各小程序平台上运行
links:
  - label: Taro 的说明文档
    url: https://docs.taro.zone/docs/platform-plugin/reconciler
  - label: 笔者之前在贝壳小程序运行时项目中，也做过类似尝试
    url: https://mp.weixin.qq.com/s/P-djmkyB7urFjjUQQyvf0A
```

<!--

其实小程序转换框架[Taro](https://docs.taro.zone/docs/platform-plugin/reconciler)，也是基于这个原理，借助 React Reconciler 做中转，通过监听用户代码中的虚拟dom变更事件，将操作翻译成小程序中的push和splice，从而在各小程序平台上运行

-->
