import { createApp } from 'vue'
import App from './App.vue'
import Cover from './components/Cover.vue'
import './style.css'

const embedded = new URLSearchParams(location.search).has('embedded')
const app = embedded ? createApp(Cover, {embedded:true}) : createApp(App)
app.mount('#app')
