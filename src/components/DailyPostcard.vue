<template>
  <section v-if="player && (board || error)" class="journey">
    <template v-if="board">
      <h2>Tjedna razglednica</h2>
      <div class="picture" role="img" :aria-label="'Pogled na svjetionik, otkriveno dijelova: ' + Math.min(board.days,5)">
        <span class="sun"></span><span class="island"></span><span class="tower"></span>
        <div class="shutters" aria-hidden="true"><i v-for="i in 5" :key="i" :class="{covered:i>board.days}"></i></div>
      </div>
      <p>{{ board.days >= 5 ? 'Svjetionik je u tvojoj kolekciji.' : 'Odigrani dani: ' + board.days + ' / 5' }}
        <strong v-if="board.days === 7"> · Žig za svih sedam dana</strong></p>
      <details v-if="board.collection.length"><summary>Moje razglednice ({{board.collection.length}})</summary>
        <p v-for="item in board.collection" :key="item.week">Svjetionik · tjedan od {{date(item.week)}} {{item.days === 7 ? '✦' : ''}}</p>
      </details>
      <h3>Sutrašnji dvoboj</h3>
      <p>Bod osvaja bliža sredina raspona. Kod jednake udaljenosti pitanje završava neriješeno.</p>
      <form v-if="sessionId && board.friends.length" @submit.prevent="invite">
        <label>Prijatelj <select v-model="selected"><option value="">Odaberi prijatelja</option>
          <option v-for="f in available" :key="f.id" :value="f.id">{{f.name}}</option></select></label>
        <button :disabled="busy || !selected">Izazovi za sutra</button>
      </form>
      <p v-if="!board.matches.length">Nema zakazanih dvoboja.</p>
      <p v-for="m in board.matches" :key="m.day+m.friend_id">
        <strong>{{m.opponent}}</strong> · {{date(m.day)}} ·
        <template v-if="m.score">{{m.score[0] === m.score[1] ? 'Neriješeno' : m.score[0] > m.score[1] ? 'Pobjeda' : 'Poraz'}} {{m.score[0]}} : {{m.score[1]}}</template>
        <template v-else>{{m.day < board.today ? 'Nedovršen dvoboj' : m.day === board.today ? 'Čeka završetak obje igre' : m.sent ? 'Izazov poslan' : 'Prijatelj te izaziva'}}</template>
      </p>
    </template>
    <p v-if="error" role="status">{{error}} <button :disabled="busy" @click="load()">Pokušaj ponovno</button></p>
  </section>
</template>
<script setup>
import {computed,ref,watch,onMounted,onUnmounted} from 'vue'
import {useAuthStore} from '@/stores/authStore'
import {supabase} from '@/services/supabase'
const props=defineProps({sessionId:{type:String,default:null}})
const auth=useAuthStore()
const player=computed(()=>auth.user && !auth.user.is_anonymous && !auth.isRecovery ? auth.user.id : null)
const board=ref(null), selected=ref(''), error=ref(''), busy=ref(false)
let version=0, timer, recorded=null
const available=computed(()=>board.value.friends.filter(f=>!board.value.matches.some(m=>m.day>board.value.today && m.friend_id===f.id)))
const date=value=>new Intl.DateTimeFormat('hr-HR',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'))
async function load(friend=null){
  if(!player.value || busy.value) return
  const token=version
  busy.value=true
  try {
    const session=props.sessionId!==recorded ? props.sessionId : null
    const {data,error:failure}=await supabase.rpc('daily_postcard',{p_session_id:session,p_friend:friend})
    if(failure) throw failure
    if(token!==version) return
    recorded=props.sessionId
    board.value=data
    error.value=''
    if(friend) selected.value=''
  } catch {
    if(token===version) error.value='Razglednica i dvoboji trenutačno nisu dostupni.'
  } finally { if(token===version) busy.value=false }
}
function invite(){ if(selected.value) load(selected.value) }
watch([player,()=>props.sessionId],()=>{
  version++;board.value=null;selected.value='';error.value='';busy.value=false;recorded=null
  load()
},{immediate:true})
onMounted(()=>{timer=setInterval(()=>{if(!document.hidden)load()},60000)})
onUnmounted(()=>{version++;clearInterval(timer)})
</script>
<style scoped>
.journey{max-width:760px;margin:24px auto;padding:24px;border:2px solid #211f1a;border-radius:16px;background:#fffaf0;color:#242420}
.journey h3{margin-top:20px}.journey p,.journey form,.journey details{margin-top:10px}.journey select,.journey button{padding:8px;border:1px solid;border-radius:6px;background:white}.journey button{margin:4px;background:#ffdc54}.journey button:disabled{opacity:.55}
.picture{position:relative;overflow:hidden;height:140px;margin-top:12px;border-radius:8px;background:linear-gradient(#f4b994,#f9dfac 66%,#46878e 66%,#215d72)}
.sun,.island,.tower,.shutters{position:absolute}.sun{border-radius:100%;width:43px;height:43px;background:#fff2ad;left:18%;top:20%}.island{background:#46584e;width:60%;height:28%;border-radius:85% 50% 0 0;bottom:15%;right:-10%}.tower{height:51%;width:22px;right:25%;bottom:32%;background:repeating-linear-gradient(#a74a36 0 14px,#ffedd3 14px 28px);border-top:9px solid #383f43;transform:perspective(70px) rotateX(10deg)}.tower:before{content:'';position:absolute;top:-21px;left:-2px;border-left:13px solid transparent;border-right:13px solid transparent;border-bottom:12px solid #383f43}
.shutters{inset:0;display:flex}.shutters i{flex:1}.covered{background:repeating-linear-gradient(45deg,#e7dfc8 0 8px,#eee7d5 8px 16px);border-left:1px dashed #aa9b79}
</style>
