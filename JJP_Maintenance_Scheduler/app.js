(() => {
  const KEY='jjp-work-scheduler-v1';
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const shortDays=['MON','TUE','WED','THU','FRI','SAT','SUN'];
  const defaults=[
    {name:'',offCount:2,offDays:[5,6]},
    {name:'',offCount:1,offDays:[4]},
    {name:'',offCount:1,offDays:[0]}
  ];
  let state=load(); let view='monthly';
  const defaultHeader='MAINTENANCE SCHEDULE';
  const $=id=>document.getElementById(id);
  const monthSelect=$('monthSelect'),yearSelect=$('yearSelect'),container=$('scheduleContainer');
  const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
  monthNames.forEach((m,i)=>monthSelect.add(new Option(m,i)));
  const now=new Date(); monthSelect.value=now.getMonth(); yearSelect.value=now.getFullYear();
  function load(){try{const saved=JSON.parse(localStorage.getItem(KEY));if(!saved)return {employees:defaults,entries:{}};if(Array.isArray(saved.employees)){const oldNames=['Ruel Sanchez','Baylon Ybanez','Jayniel Languido'];saved.employees.forEach((emp,i)=>{if(oldNames.includes(emp.name))emp.name='';});}return saved}catch{return {employees:defaults,entries:{}}}}
  function save(){localStorage.setItem(KEY,JSON.stringify(state));$('saveStatus').textContent='Saved on this device';}
  function keyDate(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
  function mondayOf(d){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
  function entry(empIndex,date){const k=keyDate(date);state.entries[k] ||= {};state.entries[k][empIndex] ||= {};return state.entries[k][empIndex]}
  function isOff(emp,date){return emp.offDays.includes((date.getDay()+6)%7)}
  function dateLabel(d){return `${d.getDate()}`}
  function parseHour(value){const n=Number(String(value).trim());return Number.isInteger(n)&&n>=0&&n<=24?n:null}
  function formatHour(hour){if(hour===null||hour===undefined||hour==='')return '';const h=Number(hour)%24;const suffix=h<12?'AM':'PM';const display=h%12||12;return `${display}:00 ${suffix}`}
  function legacyHour(value){if(value===undefined||value===null||value==='')return '';const match=String(value).match(/^(\d{1,2}):\d{2}/);return match?String(Number(match[1])):''}
  function render(){
    const y=Number(yearSelect.value),m=Number(monthSelect.value);const first=new Date(y,m,1),last=new Date(y,m+1,0);const start=mondayOf(first);
    $('scheduleTitle').textContent=`${monthNames[m].toUpperCase()} ${y}`;
    const headerText=String(state.headerTitle||defaultHeader).trim()||defaultHeader;
    $('headerTitleInput').value=headerText;
    $('scheduleHeader').textContent=headerText;
    $('brandSubtitle').textContent=headerText;
    container.innerHTML='';let weekStart=new Date(start),weekNo=1;
    if(view==='weekly'){
      const weeks=[];for(let w=new Date(start);w<=last;w.setDate(w.getDate()+7))weeks.push(new Date(w));
      const chosen=window.selectedWeek||0;weekStart=weeks[Math.min(chosen,weeks.length-1)];
      const select=document.createElement('div');select.className='field';select.style.marginBottom='10px';select.innerHTML='<label for="weekSelect">SELECT WEEK</label><select id="weekSelect"></select>';
      container.append(select);const sel=select.querySelector('select');weeks.forEach((d,i)=>sel.add(new Option(`Week ${i+1} · ${d.getDate()} ${monthNames[d.getMonth()].slice(0,3)}`,i)));sel.value=String(Math.min(chosen,weeks.length-1));sel.addEventListener('change',()=>{window.selectedWeek=Number(sel.value);render()});
      addWeek(weekStart,1,y,m);
    } else {
      while(weekStart<=last){addWeek(weekStart,weekNo,y,m);weekStart=new Date(weekStart);weekStart.setDate(weekStart.getDate()+7);weekNo++;}
    }
    save();
  }
  function addWeek(start,weekNo,y,m){
    const dates=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return d});
    const relevant=dates.some(d=>d.getMonth()===m&&d.getFullYear()===y);if(!relevant)return;
    const card=document.createElement('section');card.className='week-card';
    card.setAttribute('aria-label',`Schedule dates ${dates[0].toLocaleDateString('en-US',{month:'short',day:'numeric'})} to ${dates[6].toLocaleDateString('en-US',{month:'short',day:'numeric'})}`);
    const wrap=document.createElement('div');wrap.className='table-wrap';const table=document.createElement('table');table.className='schedule-table';
    let html='<thead><tr><th class="name-col" rowspan="2">NAMES</th>'+dates.map((d,i)=>`<th colspan="2" class="${d.getMonth()!==m?'date-muted':''}">${days[i].toUpperCase()}</th>`).join('')+'</tr><tr>'+dates.map(d=>`<th colspan="2" class="${d.getMonth()!==m?'date-muted':''}">${dateLabel(d)}</th>`).join('')+'</tr><tr><th class="name-col"></th>'+dates.map(()=>'<th>IN</th><th>OUT</th>').join('')+'</tr></thead><tbody>';
    state.employees.forEach((emp,ei)=>{html+=`<tr><th class="employee-name-cell"><input class="employee-name-input" type="text" inputmode="text" enterkeyhint="done" autocomplete="off" autocapitalize="words" maxlength="60" placeholder="Tap to enter name" aria-label="Employee ${ei+1} name" data-employee-name="${ei}" value="${escapeHtml(emp.name)}"></th>`;dates.forEach((d,di)=>{const e=entry(ei,d);const off=e.dayOff!==undefined?e.dayOff:isOff(emp,d);if(off){html+=`<td colspan="2" class="off-cell"><button type="button" data-action="toggle-off" data-emp="${ei}" data-date="${keyDate(d)}" title="Click to change to work shift">DAY OFF</button></td>`}else{html+=`<td class="work-cell"><input class="time-input" type="text" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="--" aria-label="${escapeHtml(emp.name)} ${days[di]} IN (24-hour number)" data-emp="${ei}" data-date="${keyDate(d)}" data-field="in" data-hour="${e.inHour!==undefined?e.inHour:legacyHour(e.in)}" value="${formatHour(e.inHour!==undefined?e.inHour:legacyHour(e.in))}" title="Type 0 to 24; e.g. 14 becomes 2:00 PM"><button class="set-off-btn" type="button" data-action="set-off" data-emp="${ei}" data-date="${keyDate(d)}">Set OFF</button></td><td class="work-cell"><input class="time-input" type="text" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="--" aria-label="${escapeHtml(emp.name)} ${days[di]} OUT (24-hour number)" data-emp="${ei}" data-date="${keyDate(d)}" data-field="out" data-hour="${e.outHour!==undefined?e.outHour:legacyHour(e.out)}" value="${formatHour(e.outHour!==undefined?e.outHour:legacyHour(e.out))}" title="Type 0 to 24; e.g. 14 becomes 2:00 PM"></td>`}});html+='</tr>'});
    html+='</tbody>';table.innerHTML=html;wrap.append(table);card.append(wrap);container.append(card);
    table.querySelectorAll('input[data-employee-name]').forEach(input=>{input.addEventListener('input',()=>{const i=Number(input.dataset.employeeName);state.employees[i].name=input.value;save()});input.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();input.blur()}})});
    table.querySelectorAll('input[data-field]').forEach(input=>{
      input.addEventListener('focus',()=>{input.value=input.dataset.hour||'';input.select()});
      input.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'').slice(0,2)});
      input.addEventListener('blur',()=>{const raw=input.value.trim();const e=entry(Number(input.dataset.emp),new Date(input.dataset.date+'T12:00:00'));const field=input.dataset.field+'Hour';if(raw===''){delete e[field];input.dataset.hour='';input.value='';if(e[input.dataset.field]!==undefined)delete e[input.dataset.field];save();return}const hour=parseHour(raw);if(hour===null){input.value=formatHour(input.dataset.hour);return}e[field]=hour;delete e[input.dataset.field];input.dataset.hour=String(hour);input.value=formatHour(hour);save()});
      input.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();input.blur()}});
    });
    table.querySelectorAll('[data-action="toggle-off"]').forEach(btn=>btn.addEventListener('click',()=>{const e=entry(Number(btn.dataset.emp),new Date(btn.dataset.date+'T12:00:00'));e.dayOff=false;save();render()}));
    table.querySelectorAll('[data-action="set-off"]').forEach(btn=>btn.addEventListener('click',()=>{const e=entry(Number(btn.dataset.emp),new Date(btn.dataset.date+'T12:00:00'));e.dayOff=true;e.in='';e.out='';delete e.inHour;delete e.outHour;save();render()}));
  }
  function hasFilledEmployee(emp){return Boolean(emp && String(emp.name||'').trim());}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function settings(){const root=$('employeeSettings');root.innerHTML='';state.employees.forEach((emp,i)=>{const card=document.createElement('div');card.className='employee-card';card.innerHTML=`<label>EMPLOYEE ${i+1} NAME</label><input type="text" maxlength="60" value="${escapeHtml(emp.name)}" data-name="${i}"><label>DAY OFF PER WEEK</label><select class="day-count" data-count="${i}"><option value="1">1 day off</option><option value="2">2 days off</option></select><label>CHOOSE DAY(S) OFF</label><div class="weekday-picks">${shortDays.map((d,di)=>`<label><input type="checkbox" data-day="${di}" data-emp="${i}" ${emp.offDays.includes(di)?'checked':''}>${d}</label>`).join('')}</div>`;card.querySelector('[data-count]').value=emp.offCount;root.append(card)});
    root.querySelectorAll('[data-name]').forEach(el=>el.addEventListener('change',()=>{const i=Number(el.dataset.name);state.employees[i].name=el.value.trim();save();render()}));
    root.querySelectorAll('[data-count]').forEach(el=>el.addEventListener('change',()=>{const i=Number(el.dataset.count),emp=state.employees[i];emp.offCount=Number(el.value);while(emp.offDays.length<emp.offCount){const next=[0,1,2,3,4,5,6].find(d=>!emp.offDays.includes(d));emp.offDays.push(next)}emp.offDays=emp.offDays.slice(0,emp.offCount);save();settings();render()}));
    root.querySelectorAll('[data-day]').forEach(el=>el.addEventListener('change',()=>{const emp=state.employees[Number(el.dataset.emp)],day=Number(el.dataset.day);if(el.checked){if(emp.offDays.length>=emp.offCount){el.checked=false;return}emp.offDays.push(day)}else{emp.offDays=emp.offDays.filter(d=>d!==day)}save();render()}));
  }
  const employeeMenu=$('employeeMenu'),employeeMenuBtn=$('employeeMenuBtn');
  function closeEmployeeMenu(){employeeMenu.classList.add('hidden');employeeMenuBtn.setAttribute('aria-expanded','false')}
  employeeMenuBtn.addEventListener('click',()=>{const opening=employeeMenu.classList.contains('hidden');employeeMenu.classList.toggle('hidden');employeeMenuBtn.setAttribute('aria-expanded',String(opening))});
  document.addEventListener('click',ev=>{if(!ev.target.closest('.employee-menu-wrap'))closeEmployeeMenu()});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeEmployeeMenu()});
  $('addEmployeeBtn').addEventListener('click',()=>{
    closeEmployeeMenu();
    state.employees.push({name:'',offCount:1,offDays:[6]});
    save();
    render();
    const inputs=container.querySelectorAll('input[data-employee-name]');
    const last=inputs[inputs.length-1];
    if(last){last.focus();last.scrollIntoView({behavior:'smooth',block:'center'});}
    $('saveStatus').textContent='Employee added to all weeks';
  });
  $('deleteEmployeeBtn').addEventListener('click',()=>{
    closeEmployeeMenu();
    if(!state.employees.length){alert('There are no employees to delete.');return;}
    const list=state.employees.map((emp,i)=>`${i+1}. ${emp.name.trim()||'(No name)'}`).join('\n');
    const answer=prompt(`DELETE EMPLOYEE\n\nEnter the employee name OR row number to delete:\n\n${list}`);
    if(answer===null)return;
    const query=answer.trim();if(!query)return;
    let index=-1;
    if(/^\d+$/.test(query)){
      const row=Number(query);if(row>=1&&row<=state.employees.length)index=row-1;
    }else{
      const matches=state.employees.map((emp,i)=>({emp,i})).filter(x=>x.emp.name.trim().toLocaleLowerCase()===query.toLocaleLowerCase());
      if(matches.length===1)index=matches[0].i;
      else if(matches.length>1){alert('More than one employee has that name. Please enter the row number instead.');return;}
    }
    if(index<0){alert('Employee not found. Please enter an exact employee name or a valid row number.');return;}
    const employee=state.employees[index],displayName=employee.name.trim()||'(No name)';
    if(!confirm(`Confirm delete?\n\nDelete employee: ${displayName}\nRow number: ${index+1}\n\nThis employee and their schedule entries will be removed from all weeks. This cannot be undone.`))return;
    state.employees.splice(index,1);
    Object.keys(state.entries||{}).forEach(dateKey=>{
      const dayEntries=state.entries[dateKey]||{},remapped={};
      Object.keys(dayEntries).forEach(oldKey=>{const oldIndex=Number(oldKey);if(!Number.isInteger(oldIndex)||oldIndex===index)return;remapped[oldIndex>index?oldIndex-1:oldIndex]=dayEntries[oldKey];});
      state.entries[dateKey]=remapped;
    });
    save();render();if(!$('settingsPanel').classList.contains('hidden'))settings();
    $('saveStatus').textContent=`Deleted ${displayName} (Row ${index+1})`;
  });
  $('employeesBtn').addEventListener('click',()=>{closeEmployeeMenu();$('settingsPanel').classList.toggle('hidden');settings()});$('closeSettings').addEventListener('click',()=>$('settingsPanel').classList.add('hidden'));
  $('monthlyBtn').addEventListener('click',()=>{view='monthly';window.selectedWeek=0;$('monthlyBtn').classList.add('active');$('weeklyBtn').classList.remove('active');render()});
  $('weeklyBtn').addEventListener('click',()=>{view='weekly';window.selectedWeek=0;$('weeklyBtn').classList.add('active');$('monthlyBtn').classList.remove('active');render()});
  $('headerTitleInput').addEventListener('input',()=>{state.headerTitle=$('headerTitleInput').value;const title=state.headerTitle.trim()||defaultHeader;$('scheduleHeader').textContent=title;$('brandSubtitle').textContent=title;save()});
  monthSelect.addEventListener('change',()=>{window.selectedWeek=0;render()});yearSelect.addEventListener('change',()=>{window.selectedWeek=0;render()});
  // Downloads are generated directly on button tap; no print dialog is needed.
  function downloadBlob(blob, filename){
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=filename;a.style.display='none';
    document.body.appendChild(a);
    if(navigator.msSaveOrOpenBlob){navigator.msSaveOrOpenBlob(blob,filename);a.remove();URL.revokeObjectURL(url);return;}
    a.click();
    setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},1500);
  }
  function getMonthRows(){
    const y=Number(yearSelect.value),m=Number(monthSelect.value),first=new Date(y,m,1),last=new Date(y,m+1,0);
    const rows=[];
    for(let d=new Date(first);d<=last;d.setDate(d.getDate()+1)){
      state.employees.forEach((emp,i)=>{
        const e=entry(i,d),off=e.dayOff!==undefined?e.dayOff:isOff(emp,d);
        rows.push([keyDate(d),days[(d.getDay()+6)%7],emp.name,off?'':formatHour(e.inHour!==undefined?e.inHour:legacyHour(e.in)),off?'':formatHour(e.outHour!==undefined?e.outHour:legacyHour(e.out)),off?'DAY OFF':'WORK']);
      });
    }
    return {y,m,rows};
  }
  function preparePrintRows(){
    container.querySelectorAll('.week-card').forEach(card=>{
      const rows=[...card.querySelectorAll('tbody tr')];
      let visible=0;
      rows.forEach(row=>{
        const name=row.querySelector('.employee-name-input')?.value.trim()||'';
        row.classList.toggle('print-hide-row',!name);
        if(name)visible++;
      });
      card.classList.toggle('print-hide-week',visible===0);
    });
  }
  window.addEventListener('beforeprint',preparePrintRows);
  window.addEventListener('afterprint',()=>{
    container.querySelectorAll('.print-hide-row').forEach(row=>row.classList.remove('print-hide-row'));
    container.querySelectorAll('.print-hide-week').forEach(card=>card.classList.remove('print-hide-week'));
  });
  $('printBtn').addEventListener('click',()=>{closeEmployeeMenu();save();preparePrintRows();window.print()});
  $('csvBtn').addEventListener('click',()=>{
    closeEmployeeMenu();save();const {y,m,rows}=getMonthRows();
    const data=[['Date','Day','Employee','IN','OUT','Status'],...rows];
    const csv=data.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    downloadBlob(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),`Maintenance-Schedule-${monthNames[m]}-${y}.csv`);
    $('saveStatus').textContent='CSV download started';
  });
  // Build a one-page A4 landscape PDF. Monthly view automatically compresses
  // table heights and typography to fit every week; weekly view exports one week.
  $('pdfBtn').addEventListener('click',()=>{
    closeEmployeeMenu();save();
    const y=Number(yearSelect.value),m=Number(monthSelect.value);
    const first=new Date(y,m,1),last=new Date(y,m+1,0),monthStart=mondayOf(first);
    const allWeeks=[];
    for(let w=new Date(monthStart);w<=last;w.setDate(w.getDate()+7)){
      allWeeks.push(Array.from({length:7},(_,i)=>{const d=new Date(w);d.setDate(d.getDate()+i);return d;}));
    }
    const namedEmployees=state.employees.map((emp,index)=>({emp,index})).filter(x=>hasFilledEmployee(x.emp));
    const weeksToExport=view==='weekly'?[allWeeks[Math.min(window.selectedWeek||0,allWeeks.length-1)]]:allWeeks;
    const weeks=weeksToExport.filter(dates=>namedEmployees.length>0 && dates.some(d=>d.getMonth()===m && d.getFullYear()===y));
    if(!namedEmployees.length){alert('No filled employee rows to export. Please enter at least one employee name first.');return;}
    const esc=t=>String(t??'').normalize('NFKD').replace(/[^\x20-\x7E]/g,'');
    const pdfStr=t=>esc(t).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
    const W=842,H=595,margin=22;
    const text=(x,y,size,t,bold=false)=>`BT /${bold?'F2':'F1'} ${size.toFixed(2)} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${pdfStr(t)}) Tj ET\n`;
    const availableTop=H-42, bottom=margin;
    const headerH=view==='weekly'?48:42;
    const gap=weeks.length>1?4:0;
    const blockH=(availableTop-bottom-headerH-gap*(weeks.length-1))/weeks.length;
    const titleSize=weeks.length>=6?13:16;
    const monthSize=weeks.length>=6?8:10;
    const nameW=112, x0=margin, dayW=(W-2*margin-nameW)/7;
    const headDay=Math.max(8,Math.min(11,blockH*.13));
    const dateH=Math.max(8,blockH*.12), inoutH=Math.max(8,blockH*.12);
    const employeeCount=namedEmployees.length;
    const empH=(blockH-headDay-dateH-inoutH)/employeeCount;
    const fontEmp=Math.max(3.6,Math.min(8,empH*.43));
    const fontTime=Math.max(3.4,Math.min(7.2,empH*.34));
    let c='';
    const pdfHeader=String(state.headerTitle||defaultHeader).trim()||defaultHeader;
    c+=text(Math.max(margin,W/2-pdfHeader.length*titleSize*.28),H-25,titleSize,pdfHeader,true);
    c+=text(W/2-42,H-25-titleSize-5,monthSize,`${monthNames[m].toUpperCase()} ${y}`,true);
    let top=H-42-headerH;
    weeks.forEach((dates,wi)=>{
      const tableTop=top;
      const totalH=blockH;
      const xName=x0;
      // Column headers: weekday and date, followed by IN/OUT labels.
      let yy=tableTop-headDay;
      c+=`0.91 g ${x0} ${yy} ${W-2*margin} ${headDay} re f 0 g\n`;
      c+=text(xName+4,yy+Math.max(2,(headDay-6)/2),Math.min(8,headDay*.55),'EMPLOYEE',true);
      dates.forEach((d,i)=>{
        const dx=x0+nameW+i*dayW;
        c+=text(dx+dayW/2-10,yy+Math.max(2,(headDay-6)/2),Math.min(8,headDay*.55),shortDays[i],true);
      });
      yy-=dateH;
      c+=`0.97 g ${x0} ${yy} ${W-2*margin} ${dateH} re f 0 g\n`;
      dates.forEach((d,i)=>{
        const dx=x0+nameW+i*dayW;
        c+=text(dx+dayW/2-3,yy+Math.max(2,(dateH-6)/2),Math.min(7.5,dateH*.58),String(d.getDate()),true);
      });
      yy-=inoutH;
      c+=`0.94 g ${x0} ${yy} ${W-2*margin} ${inoutH} re f 0 g\n`;
      dates.forEach((d,i)=>{
        const dx=x0+nameW+i*dayW;
        c+=text(dx+dayW*.25-4,yy+Math.max(2,(inoutH-5)/2),Math.min(6.5,inoutH*.55),'IN',true);
        c+=text(dx+dayW*.72-6,yy+Math.max(2,(inoutH-5)/2),Math.min(6.5,inoutH*.55),'OUT',true);
      });
      for(let r=0;r<namedEmployees.length;r++){
        const employee=namedEmployees[r].emp, employeeIndex=namedEmployees[r].index;
        const rowY=yy-empH;
        c+=`0.55 G 0.45 w ${x0} ${rowY} ${W-2*margin} ${empH} re S 0 G\n`;
        c+=text(xName+4,rowY+Math.max(2,(empH-fontEmp)/2),fontEmp,employee.name,true);
        dates.forEach((d,i)=>{
          const dx=x0+nameW+i*dayW;
          c+=`0.72 G 0.4 w ${dx.toFixed(2)} ${rowY.toFixed(2)} ${dayW.toFixed(2)} ${empH.toFixed(2)} re S 0 G\n`;
          const e=entry(employeeIndex,d),off=e.dayOff!==undefined?e.dayOff:isOff(employee,d);
          if(off){c+=`0.00 0.69 0.31 rg ${dx.toFixed(2)} ${rowY.toFixed(2)} ${dayW.toFixed(2)} ${empH.toFixed(2)} re f 0 g\n`;c+=`1 0 0 rg\n`;c+=text(dx+dayW/2-12,rowY+Math.max(2,(empH-fontTime)/2),fontTime,'DAY OFF',true);c+=`0 g\n`;}
          else {
            const ih=e.inHour!==undefined?e.inHour:legacyHour(e.in),oh=e.outHour!==undefined?e.outHour:legacyHour(e.out);
            const inText=formatHour(ih)||'--',outText=formatHour(oh)||'--';
            c+=text(dx+2,rowY+empH*.58,fontTime,inText,true);
            c+=text(dx+2,rowY+empH*.22,fontTime,outText,true);
          }
        });
        yy=rowY;
      }
      // Outer name column separators and table border.
      c+=`0.55 G 0.55 w ${x0} ${yy} ${W-2*margin} ${tableTop-yy} re S 0 G\n`;
      c+=`0.55 G 0.55 w ${x0+nameW} ${yy} 0 ${tableTop-yy} m S 0 G\n`;
      top=yy-gap;
    });
    const objects=[];const add=o=>(objects.push(o),objects.length);
    const catalog=add(''),pagesObj=add('');
    const font1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const font2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    const stream=c;
    const contentId=add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId=add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R >> >> /Contents ${contentId} 0 R >>`);
    objects[catalog-1]='<< /Type /Catalog /Pages 2 0 R >>';
    objects[pagesObj-1]=`<< /Type /Pages /Kids [${pageId} 0 R] /Count 1 >>`;
    let out='%PDF-1.4\n',offsets=[0];
    objects.forEach((o,i)=>{offsets.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`;});
    const xref=out.length;out+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
    for(let i=1;i<offsets.length;i++)out+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
    out+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const suffix=view==='weekly'?'Weekly':'Monthly';
    downloadBlob(new Blob([out],{type:'application/pdf'}),`Maintenance-${suffix}-Schedule-${monthNames[m]}-${y}.pdf`);
    $('saveStatus').textContent='Filtered one-page PDF download started';
  });
  render();
})();
