import {models,soundModels} from './models.mjs?v=20261205';
import {activities,systemName} from './activities.mjs?v=20261205';
import {scenes} from './scenes.mjs?v=20261205';
import {healthScenario,packetScenarios,soundScenario,soundSuccess} from './scenarios.mjs?v=20261205';

const digits = new Intl.NumberFormat('ar-PS');
const modelOf = id => systemName[id] || id;
const matches = (state, values) => Object.entries(values).every(([key,value])=>state[key]===value);
const defaults = controls => Object.fromEntries(controls.map(control=>[control.key,control.initial]));

export function getActivities(id) {
  return activities[id] || activities[modelOf(id)] || [];
}

export function setup(id, activity) {
  if (activity.model==='health') return healthScenario(activity.scenario);
  if (packetScenarios[activity.model]) return packetScenarios[activity.model];
  if (activity.model==='sound-lab') {
    return {
      controls:soundModels[activity.scenario],
      result:state=>soundScenario(activity.scenario,state),
      success:(state,log)=>soundSuccess(activity.scenario,state,log)
    };
  }
  const name = modelOf(id);
  return {
    controls:activity.scene==='diffusion'?models[name].controls.filter(control=>control.key==='gradient'):models[name].controls,
    result:state=>scenes[name](state,activity.scene),
    success:(state,log)=>matches(state,activity.target)&&activity.compare.every(required=>log.some(row=>matches(row,required)))
  };
}

function figure({shape,readout}) {
  return `<figure class="packet-figure">
    <svg viewBox="0 0 480 250" aria-hidden="true" focusable="false">${shape}</svg>
    <figcaption>${readout}</figcaption>
  </figure>`;
}

function controlMarkup(control,value) {
  const {key,label,min,max,unit,values} = control;
  return `<label class="packet-input">${label}
    ${values
      ? `<select data-packet-control="${key}">${values.map(([k,name])=>`<option value="${k}" ${value===k?'selected':''}>${name}</option>`).join('')}</select>`
      : `<output data-packet-value="${key}">${digits.format(value)} ${unit}</output>
        <input type="range" data-packet-control="${key}" min="${min}" max="${max}" step="1" value="${value}">`}
  </label>`;
}

export function renderLab(host,id) {
  const list = getActivities(id);
  if (!list.length) { host.remove(); return; }
  const visits = new Map();
  host.innerHTML = `<h3>محاكاة أنشطة الرزمة</h3>
    <label class="packet-select">اختر نشاطًا<select data-packet-activity>${list.map((activity,i)=>`<option value="${i}">${activity.title} · ص ${digits.format(activity.page)}</option>`).join('')}</select></label>
    <div data-packet-workspace></div>`;
  const panel = host.querySelector('[data-packet-workspace]');
  const picker = host.querySelector('[data-packet-activity]');

  function mount(index) {
    const activity = list[index];
    const {controls,result,success} = setup(id,activity);
    const start = {...defaults(controls),...activity.initial};
    const visit = visits.get(index) || {state:{...start}, log:[], note:''};
    visits.set(index,visit);
    panel.innerHTML = `<p class="packet-prompt">${activity.task}</p>
      <div class="packet-experiment"><fieldset><legend>اضبط النموذج</legend>
        ${controls.map(control=>controlMarkup(control,visit.state[control.key])).join('')}
      </fieldset><div><div data-packet-model></div>
        <div class="packet-actions">
          <button type="button" class="secondary" data-effect-silent data-packet-record>احفظ الملاحظة</button>
          <button type="button" data-effect-silent data-packet-check>تحقّق من المهمة</button>
          <button type="button" class="secondary" data-effect-silent data-packet-reset>أعد التجربة</button>
        </div></div></div>
      <p class="packet-feedback" role="status" data-packet-feedback></p>
      <details class="packet-observations" open><summary>ملاحظاتي ومقارنة النتائج</summary>
        <ol data-packet-log></ol><label class="packet-input">فسّر النتيجة بكلماتك<textarea rows="2" data-packet-note></textarea></label>
      </details>`;

    const model = panel.querySelector('[data-packet-model]');
    const feedback = panel.querySelector('[data-packet-feedback]');
    const log = panel.querySelector('[data-packet-log]');
    const note = panel.querySelector('[data-packet-note]');
    note.value = visit.note;
    note.oninput = () => { visit.note = note.value; };

    function draw() {
      const state = visit.state;
      model.innerHTML = figure(result(state));
      controls.filter(control=>!control.values).forEach(({key,unit})=>{
        panel.querySelector('[data-packet-value="'+key+'"]').textContent = `${digits.format(state[key])} ${unit}`;
      });
      if (id==='potential') {
        panel.querySelectorAll('[data-packet-control]').forEach(control=>{
          const key=control.dataset.packetControl;
          control.disabled=state.mode==='spring'?['mass','height'].includes(key):key==='compression';
        });
      }
    }

    function drawLog() {
      log.replaceChildren(...visit.log.map(row=>{
        const li = document.createElement('li');
        li.textContent = result(row).readout;
        return li;
      }));
    }

    for (const definition of controls) {
      const control = panel.querySelector('[data-packet-control="'+definition.key+'"]');
      control.oninput = () => {
        visit.state[definition.key] = definition.values
          ? definition.values.find(([value])=>String(value)===control.value)[0]
          : control.valueAsNumber;
        feedback.textContent = '';
        draw();
      };
    }
    panel.querySelector('[data-packet-record]').onclick = () => {
      if (visit.log.some(row=>matches(row,visit.state))) {
        feedback.removeAttribute('data-result');
        feedback.textContent = 'هذه القراءة محفوظة. غيّر أحد المدخلات لتقارن.';
        return;
      }
      if (visit.log.length>=8) visit.log.shift();
      visit.log.push({...visit.state});
      drawLog();
      feedback.removeAttribute('data-result');
      feedback.textContent = 'حُفظت الملاحظة.';
    };
    panel.querySelector('[data-packet-check]').onclick = () => {
      const complete = success(visit.state,visit.log);
      feedback.dataset.result = complete?'correct':'retry';
      feedback.textContent = complete?'أتممت المهمة. فسّر النتيجة مستندًا إلى الملاحظة.':'راجع المطلوب والقيم التي ضبطتها والقراءات التي حفظتها.';
      if (!LabAudio.channel) {
        LabAudio.unlock();
        LabAudio.tone(complete?'complete':'drop',{channel:'science',duration:.18});
      }
    };
    panel.querySelector('[data-packet-reset]').onclick = () => {
      visits.delete(index);
      mount(index);
      panel.querySelector('[data-packet-control]').focus();
    };
    draw();
    drawLog();
  }
  picker.onchange = () => mount(+picker.value);
  mount(0);
}

export function renderMap(host,id) {
  const name = modelOf(id);
  const model = models[name];
  if (!model) {host.remove();return;}
  host.innerHTML = `<h3>خريطة المفاهيم</h3><div class="packet-summary">
    ${figure(scenes[name]({...defaults(model.controls),...model.example}))}
    <ol class="packet-flow">${model.summary.map(item=>`<li>${item}</li>`).join('')}</ol>
  </div>`;
}
