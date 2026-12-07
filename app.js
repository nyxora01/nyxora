const STORAGE_KEY = 'dailyfit-v1';
const defaults = { profile: null, days: {} };
let data = loadData();
let toastTimer;

function loadData() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
  catch { return { ...defaults }; }
}
function saveData() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
function dayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function today() { if (!data.days[dayKey()]) data.days[dayKey()] = { foods: [], exercises: [], water: 0 }; return data.days[dayKey()]; }
function esc(value) { return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function showToast(message) { const el = document.getElementById('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200); }
function targetCalories() { return data.profile?.calories || 0; }
function render() {
  const log = today();
  const eaten = log.foods.reduce((sum, item) => sum + item.calories, 0);
  const minutes = log.exercises.reduce((sum, item) => sum + item.minutes, 0);
  const target = targetCalories();
  const waterGoal = Number(data.profile?.waterGoal) || 2000;
  document.getElementById('today-label').textContent = new Intl.DateTimeFormat(undefined,{weekday:'long',month:'short',day:'numeric'}).format(new Date()).toUpperCase();
  document.getElementById('calories-total').textContent = eaten.toLocaleString();
  document.getElementById('ring-consumed').textContent = eaten.toLocaleString();
  document.getElementById('calories-target-caption').textContent = target ? `Target ${target.toLocaleString()} kcal` : 'Set a goal';
  document.getElementById('calories-remaining').textContent = target ? `${Math.max(0,target-eaten).toLocaleString()} kcal left` : 'No target yet';
  document.getElementById('calorie-progress').style.width = `${target ? Math.min(eaten/target*100,100) : 0}%`;
  document.getElementById('nutrition-consumed').textContent = `${eaten.toLocaleString()} kcal`;
  document.getElementById('nutrition-target').textContent = target ? `${target.toLocaleString()} kcal` : 'Not set';
  document.getElementById('nutrition-left').textContent = target ? `${Math.max(target-eaten,0).toLocaleString()} kcal` : '—';
  document.getElementById('calorie-ring').style.background = `conic-gradient(var(--orange) ${target?Math.min(eaten/target*100,100):0}%,#f2eee8 0)`;
  document.getElementById('exercise-minutes').textContent = minutes;
  document.getElementById('movement-total-large').textContent = minutes;
  document.getElementById('exercise-count').textContent = `${log.exercises.length} ${log.exercises.length === 1 ? 'activity' : 'activities'} logged`;
  document.getElementById('exercise-progress').style.width = `${Math.min(minutes/30*100,100)}%`;
  document.getElementById('movement-bar-fill').style.width = `${Math.min(minutes/30*100,100)}%`;
  document.getElementById('water-total').textContent = log.water.toLocaleString();
  document.getElementById('water-card-total').innerHTML = `${log.water.toLocaleString()} <small>ml</small>`;
  document.getElementById('water-target-caption').textContent = `Suggested goal: ${waterGoal.toLocaleString()} ml`;
  document.getElementById('water-target-inline').textContent = waterGoal.toLocaleString();
  document.getElementById('water-progress').style.width = `${Math.min(log.water/waterGoal*100,100)}%`;
  document.getElementById('water-level').style.height = `${Math.min(log.water/waterGoal*100,100)}%`;
  document.getElementById('water-percent').textContent = `${Math.round(Math.min(log.water/waterGoal*100,100))}% complete`;
  document.getElementById('food-count').textContent = `${log.foods.length} ${log.foods.length===1?'item':'items'}`;
  renderList('food-list',log.foods,'food');
  renderList('exercise-list',log.exercises,'exercise');
  if (data.profile) {
    document.getElementById('age').value = data.profile.age;
    document.getElementById('height').value = data.profile.height;
    document.getElementById('weight').value = data.profile.weight;
    document.getElementById('formula-setting').value = data.profile.setting;
    document.getElementById('activity-level').value = data.profile.activity;
    document.getElementById('weight-goal').value = data.profile.goal;
    document.getElementById('bmi-result').textContent = data.profile.bmi;
    document.getElementById('target-result').textContent = `${data.profile.calories.toLocaleString()} kcal/day`;
    document.getElementById('bmi-note').textContent = data.profile.note;
  }
}
function renderList(id,items,type) {
  const list = document.getElementById(id);
  if (!items.length) { list.innerHTML = `<li class="empty-state">${type==='food'?'Your food log will show up here.':'Any movement counts. Log yours here.'}</li>`; return; }
  list.innerHTML = items.map((item,index) => `<li class="entry-item"><span class="entry-badge ${type==='exercise'?'exercise-badge':''}">${type==='food'?'◉':'↗'}</span><span class="entry-detail"><strong>${esc(item.name)}</strong><span>${type==='food'?'Added today':`${item.minutes} minutes`}</span></span><strong class="entry-value">${type==='food'?`${item.calories} kcal`:`${item.minutes} min`}</strong><button class="delete-entry" type="button" data-delete="${type}" data-index="${index}" aria-label="Remove ${esc(item.name)}">×</button></li>`).join('');
}
function addWater(amount) { if (!Number.isFinite(amount) || amount <= 0) return; today().water += amount; saveData(); render(); showToast(`${amount} ml water logged`); }

document.getElementById('food-form').addEventListener('submit', event => {
  event.preventDefault(); const form = event.currentTarget; const name = form.elements.name.value.trim(); const calories = Number(form.elements.calories.value);
  if (!name || !Number.isInteger(calories) || calories < 1 || calories > 10000) return showToast('Enter a food and calories from 1 to 10,000.');
  today().foods.unshift({name,calories}); saveData(); render(); form.reset(); document.getElementById('food-name').focus(); showToast('Food added to today’s log');
});
document.getElementById('exercise-form').addEventListener('submit', event => {
  event.preventDefault(); const form = event.currentTarget; const name = form.elements.name.value.trim(); const minutes = Number(form.elements.minutes.value);
  if (!name || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return showToast('Enter an activity and duration from 1 to 1,440 minutes.');
  today().exercises.unshift({name,minutes}); saveData(); render(); form.reset(); showToast('Activity added — nice work!');
});
document.getElementById('water-form').addEventListener('submit', event => { event.preventDefault(); const input = document.getElementById('water-custom'); const value=Number(input.value); if(!Number.isInteger(value)||value<1||value>5000)return showToast('Enter an amount from 1 to 5,000 ml.'); addWater(value); event.currentTarget.reset(); });
document.querySelectorAll('[data-water-add]').forEach(button => button.addEventListener('click',()=>addWater(Number(button.dataset.waterAdd))));
document.addEventListener('click', event => { const button=event.target.closest('[data-delete]'); if(!button)return; const type=button.dataset.delete; const index=Number(button.dataset.index); if(type==='food')today().foods.splice(index,1); else today().exercises.splice(index,1); saveData(); render(); showToast('Entry removed'); });
document.getElementById('profile-form').addEventListener('submit', event => {
  event.preventDefault();
  const age=Number(document.getElementById('age').value), height=Number(document.getElementById('height').value), weight=Number(document.getElementById('weight').value);
  const setting=document.getElementById('formula-setting').value, activity=Number(document.getElementById('activity-level').value), goal=document.getElementById('weight-goal').value;
  if(!Number.isInteger(age)||age<18||age>100||height<100||height>250||weight<30||weight>350){showToast('Check your details. This estimate is for adults aged 18–100.');return;}
  const bmr=10*weight+6.25*height-5*age+(setting==='male'?5:-161);
  const maintenance=bmr*activity;
  // Modest adjustment for a directional estimate; individual needs differ.
  const calories=Math.round((maintenance+(goal==='lose'?-250:goal==='gain'?250:0))/10)*10;
  const bmi=weight/((height/100)**2);
  const band=bmi<18.5?'below the usual adult range':bmi<25?'within the usual adult range':bmi<30?'above the usual adult range':'in a higher adult range';
  data.profile={age,height,weight,setting,activity,goal,calories,bmi:bmi.toFixed(1),note:`BMI is a rough screening measure and does not describe health on its own. This value is ${band}.`};
  saveData();render();showToast('Your estimates have been updated');
});
document.getElementById('reset-day').addEventListener('click',()=>{if(!confirm('Clear today’s food, movement, and water logs? Your profile and goals will be kept.'))return;data.days[dayKey()]={foods:[],exercises:[],water:0};saveData();render();showToast('Today’s logs have been cleared');});
render();
