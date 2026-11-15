// Resource/composition checks; real SDK behavior still requires a watch.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const zlib = require('node:zlib')
const root = path.resolve(__dirname, '..')
const assets = path.join(root, 'assets/bip-6')
const manifest = JSON.parse(fs.readFileSync(path.join(root,'app.json')))
assert.equal(manifest.app.appType,'watchface')
// This source uses the legacy WatchFace/hmUI globals, not @zos Mini Program APIs.
// Zeus selects different code-generation paths at minVersion >= 2.0.
assert.deepEqual(manifest.runtime.apiVersion,{minVersion:'1.0.0',target:'1.0.1',compatible:'1.0.0'})
assert.equal(manifest.targets['bip-6'].module.watchface.lockscreen,1)
assert.deepEqual(manifest.targets['bip-6'].platforms.map(p=>p.deviceSource),[9765120,9765121,10158337])

function asset(src) {
  const file=path.resolve(assets,src)
  assert(file.startsWith(assets+path.sep))
  const b=fs.readFileSync(file)
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  const w=b.readUInt32BE(16), h=b.readUInt32BE(20), parts=[]
  for(let p=8;p<b.length;) {
    const n=b.readUInt32BE(p)
    if(b.toString('ascii',p+4,p+8)==='IDAT') parts.push(b.subarray(p+8,p+8+n))
    p+=n+12
  }
  const pixels=zlib.inflateSync(Buffer.concat(parts))
  assert.equal(pixels.length,h*(1+w*4))
  return {w,h,pixels}
}

function bounds(x,y,size) {
  assert(x>=0 && y>=0 && x+size.w<=390 && y+size.h<=450,`Outside screen: ${x},${y}`)
}

function paddedGlyph(src) {
  const glyph=asset(src)
  for(const y of [0,1,glyph.h-2,glyph.h-1]) {
    for(let x=0;x<glyph.w;x++) {
      assert.equal(glyph.pixels[y*(1+glyph.w*4)+1+x*4+3],0,`${src} needs transparent top/bottom guard rows`)
    }
  }
  return glyph
}

const widgets=[]
const types=['IMG','TIME_POINTER','TEXT_IMG','IMG_DATE','IMG_ANIM','WIDGET_DELEGATE','IMG_CLICK','BUTTON','ARC_PROGRESS','IMG_POINTER']
const data={STEP:1,BATTERY:2,WEATHER_CURRENT:3,HEART:4,CAL:5,WEATHER_LOW:6,WEATHER_HIGH:7}
let weatherSnapshot={forecastData:{count:1,data:[{index:0,low:16,high:26}]},tideData:{count:1,data:[{sunrise:{hour:6,minute:0},sunset:{hour:18,minute:0}}]}}
const sensorTime={hour:12,minute:0}
const stepReading={current:8670,target:10000},batteryReading={current:75}
let weatherFailure=false
let failingWidget=null
let nativeTemperatureWidth=38,geometryUnavailable=false
const runtimeLogs=[]
const launches=[]
const calendarLauncher={startApp(options){launches.push(JSON.parse(JSON.stringify(options)))}}
const ctx=vm.createContext({
  hmApp:calendarLauncher,
  console:{log(...args){runtimeLogs.push(args)}},
  hmUI:{widget:Object.fromEntries(types.map(t=>[t,t])),
    prop:{MORE:'MORE'},
    show_level:{ONLY_NORMAL:1,ONAL_AOD:2},align:{LEFT:0,CENTER_H:1,RIGHT:2},anim_status:{START:0},
    data_type:data,createWidget(type,options) {
      assert(types.includes(type),'Undeclared widget type')
      if(type===failingWidget) throw new Error('Simulated native widget failure')
      const widget={...options,widgetType:type}
      if(type==='TEXT_IMG' && options.w===undefined) {
        widget.autoWidth=true
        widget.w=55
      }
      widgets.push(widget)
      return {
        getProperty(prop) {
          assert.equal(prop,'MORE')
          if(widget.autoWidth) {
            widget.w=geometryUnavailable || !Number.isFinite(nativeTemperatureWidth) || nativeTemperatureWidth<27 || nativeTemperatureWidth>55 ? 55 : nativeTemperatureWidth
            if(geometryUnavailable) throw new Error('Geometry unavailable')
            return {w:nativeTemperatureWidth,h:widget.h}
          }
          return {...widget}
        },
        setProperty(prop,values){assert.equal(prop,'MORE');Object.assign(widget,values)}
      }
    }},
  hmSensor:{id:{WEATHER:'WEATHER',TIME:'TIME',STEP:'STEP',BATTERY:'BATTERY'},createSensor(id){
    if(id==='TIME') return sensorTime
    if(id==='STEP') return stepReading
    if(id==='BATTERY') return batteryReading
    assert.equal(id,'WEATHER')
    return {getForecastWeather(){if(weatherFailure) throw new Error('Offline');return weatherSnapshot}}
  }},
  WatchFace(face){ctx.face=face},App(){}
})
for(const file of ['app.js','watchface/config.js','watchface/graphics.js','watchface/seconds.js','watchface/clock.js','watchface/weather.js','watchface/gauges.js',
  'watchface/curved.js','watchface/metrics.js','watchface/date.js','watchface/animation.js','watchface/shortcuts.js','watchface/index.js']) {
  const source=fs.readFileSync(path.join(root,file),'utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'')
  new vm.Script(source,{filename:file}).runInContext(ctx)
}

// Exercise the native fallback thoroughly, then test curved default separately.
vm.runInContext('config.curvedDetails=false',ctx)
for(const layout of ['minimal','airy']) {
  for(const enabled of [false,true]) {
    widgets.length=0
    vm.runInContext(`config.layout='${layout}';config.aod=${enabled};config.date=${enabled}`,ctx)
    ctx.face.build()
    const gauges=widgets.filter(w=>w.widgetType==='ARC_PROGRESS')
    assert.equal(gauges.length,enabled?7:5)
    assert.equal(gauges.find(w=>w.color===0xff8471).level,86.7)
    assert.equal(gauges.find(w=>w.color===0x7ed3a5).level,75)
    assert(!widgets.some(w=>w.widgetType==='IMG_ANIM'),'Default design must stay still')
    const aod=widgets.filter(w=>w.show_level===2)
    assert.equal(aod.length,enabled?3:0)
    assert(aod.every(w=>w.widgetType==='TIME_POINTER'||/analog\/(dial|hub)-sleep\.png$/.test(w.src)))
    assert.equal(widgets.filter(w=>w.widgetType==='IMG_DATE').length,enabled?1:0)
    const allMetrics=widgets.filter(w=>w.widgetType==='TEXT_IMG')
    const metrics=allMetrics.filter(w=>w.type!==data.WEATHER_LOW && w.type!==data.WEATHER_HIGH)
    const rangeLabels=allMetrics.filter(w=>w.type===data.WEATHER_LOW || w.type===data.WEATHER_HIGH)
    assert.deepEqual(rangeLabels.map(w=>w.type),[data.WEATHER_LOW,data.WEATHER_HIGH])
    assert(rangeLabels.every(w=>w.text===undefined && w.show_level===1),'Forecast range labels must be native/unit-aware bindings')
    assert.equal(rangeLabels[0].y,rangeLabels[1].y,'Low/high flank the centered top arc on a shared baseline')
    assert(rangeLabels[0].x+rangeLabels[0].w<=rangeLabels[1].x,'Daily range fields must fit full signed values without overlap')
    assert(!widgets.some(w=>w.src==='images/analog/range-separator.png'),'Curve endpoints no longer use a header divider')
    assert.deepEqual(metrics.map(w=>w.type),[data.STEP,data.BATTERY,data.WEATHER_CURRENT])
    assert(metrics.every(w=>w.text===undefined && w.show_level===1),'Only awake native data bindings')
    assert(!widgets.some(w=>w.src && w.src.includes('/labels/')),'Complications must use icons, not labels')
    const condition=widgets.find(w=>w.src && w.src.includes('/weather/'))
    assert.equal(condition.src,'images/analog/weather/partly-cloudy.png')
    assert.equal(condition.show_level,1)
    const taps=widgets.filter(w=>w.widgetType==='IMG_CLICK')
    assert.deepEqual(taps.map(w=>w.type),[data.STEP,data.BATTERY,data.WEATHER_CURRENT])
    assert(taps.every(w=>w.show_level===1 && w.src==='images/analog/tap.png'))
    const calendar=widgets.find(w=>w.widgetType==='BUTTON')
    assert.equal(!!calendar,enabled,'Date tap is present only when date is enabled')
    if(calendar) {
      assert.equal(calendar.show_level,1)
      assert.equal(calendar.text,'')
      assert.equal(calendar.normal_src,'images/analog/tap.png')
      assert.equal(calendar.press_src,'images/analog/tap.png')
      assert(calendar.w>=44 && calendar.h>=44)
      bounds(calendar.x,calendar.y,{w:calendar.w,h:calendar.h})
      const date=widgets.find(w=>w.widgetType==='IMG_DATE')
      assert(calendar.x<=date.month_startX && calendar.y<=date.month_startY)
      assert(calendar.x+calendar.w>=date.month_startX+48)
      assert(calendar.x+calendar.w>=date.day_startX+37 && calendar.y+calendar.h>=date.day_startY+30)
      for(const tap of taps) assert(calendar.x+calendar.w<=tap.x || tap.x+tap.w<=calendar.x || calendar.y+calendar.h<=tap.y || tap.y+tap.h<=calendar.y)
    }
    for(const tap of taps) {
      bounds(tap.x,tap.y,{w:tap.w,h:tap.h})
      assert(tap.w>=44 && tap.h>=44,'Native tap area should be usable')
      const metric=metrics.find(w=>w.type===tap.type)
      assert(tap.x<=metric.x && tap.y<=metric.y && tap.x+tap.w>=metric.x+metric.w && tap.y+tap.h>=metric.y+metric.h,'Tap region must cover the full reading')
    }
    for(let a=0;a<taps.length;a++) for(let b=a+1;b<taps.length;b++) {
      const x=taps[a],y=taps[b]
      assert(x.x+x.w<=y.x || y.x+y.w<=x.x || x.y+x.h<=y.y || y.y+y.h<=x.y,'Tap areas must not overlap')
    }
    const overlay=asset('images/analog/tap.png')
    assert.equal(overlay.pixels[4],0,'Shortcut image must be fully transparent')
    const weather=metrics.find(w=>w.type===data.WEATHER_CURRENT)
    assert.equal(weather.align_h,0,'Native temperature must begin beside the icon inside the centered group')
    assert(weather.autoWidth,'Native reading must retain documented automatic sizing')
    assert.equal(condition.x+26+4,weather.x)
    assert.equal((condition.x+weather.x+weather.w)/2,194,'Weather text retains its two-pixel left optical offset')
    assert.equal(weather.negative_image,'images/analog/weather-minus.png')
    assert(weather.font_array.every(src=>src.includes('/weather-metric/')))
    assert(weather.unit_en.endsWith('/weather-celsius.png'))
    assert(weather.imperial_unit_en.endsWith('/weather-fahrenheit.png'))
    const complications=allMetrics.map(w=>({x:w.x,y:w.y,w:w.w,h:w.h}))
    for(const w of widgets) {
      if(w.src && /\/(icons|weather)\//.test(w.src)) complications.push({x:w.x,y:w.y,...asset(w.src)})
      if(w.widgetType==='IMG_DATE') {
        complications.push({x:w.month_startX,y:w.month_startY,...asset(w.month_en_array[0])})
        const size=asset(w.day_en_array[0])
        complications.push({x:w.day_startX,y:w.day_startY,w:size.w*2+w.day_space,h:size.h})
      }
    }
    for(const tap of taps) assert(widgets.indexOf(tap)>widgets.indexOf(metrics.find(w=>w.type===tap.type)),'Shortcuts must be above the readings')
    const arcComplications=complications.map(rect=>{
      const metric=allMetrics.find(w=>w.x===rect.x && w.y===rect.y)
      if(!metric) return rect
      const sources=[...metric.font_array,metric.unit_en,metric.imperial_unit_en,metric.negative_image].filter(Boolean)
      let top=Infinity,bottom=-1
      for(const src of sources) {
        const png=asset(src)
        for(let y=0;y<png.h;y++) for(let x=0;x<png.w;x++) {
          if(png.pixels[y*(1+png.w*4)+1+x*4+3]) {top=Math.min(top,y);bottom=Math.max(bottom,y)}
        }
      }
      return {x:rect.x,y:rect.y+top,w:rect.w,h:bottom-top+1}
    })
    for(const arc of gauges) for(let angle=arc.start_angle;angle<=arc.end_angle;angle+=0.5) {
      const x=arc.center_x+arc.radius*Math.cos(angle*Math.PI/180)
      const y=arc.center_y+arc.radius*Math.sin(angle*Math.PI/180)
      for(const rect of arcComplications) assert(x<rect.x-3 || x>rect.x+rect.w+3 ||
        y<rect.y-3 || y>rect.y+rect.h+3,`Arc ${arc.start_angle} at ${angle} covers ${JSON.stringify(rect)}`)
    }
    for(const w of widgets) {
      assert([1,2].includes(w.show_level))
      if(w.src) bounds(w.x,w.y,asset(w.src))
      for(const key of ['font_array','month_en_array','day_en_array']) {
        if(w[key]) {
          assert.equal(w[key].length,key==='month_en_array'?12:10)
          w[key].forEach(paddedGlyph)
        }
      }
      for(const key of ['unit_en','unit_sc','unit_tc','imperial_unit_en','imperial_unit_sc','imperial_unit_tc','negative_image']) {
        if(w[key]) paddedGlyph(w[key])
      }
      if(w.widgetType==='TEXT_IMG') {
        bounds(w.x,w.y,{w:w.w,h:w.h})
        assert(w.h>=asset(w.font_array[0]).h,'Widget must fit padded digit cells')
        if(w.type===data.WEATHER_CURRENT) {
          assert(w.h>=asset(w.unit_en).h && w.h>=asset(w.imperial_unit_en).h,'Temperature must fit both padded units')
          const icon=widgets.find(icon=>icon.src && icon.src.includes('/weather/'))
          assert(icon.y+asset(icon.src).h+2<=w.y || w.y+w.h+2<=icon.y ||
            icon.x+asset(icon.src).w+2<=w.x || w.x+w.w+2<=icon.x,'Weather icon must not cover temperature')
        }
        const digits=w.type===data.STEP?5:3
        const suffix=w.type===data.WEATHER_CURRENT?asset(w.imperial_unit_en).w+asset(w.negative_image).w:w.type===data.BATTERY?asset(w.unit_en).w:w.negative_image?asset(w.negative_image).w:0
        assert(digits*asset(w.font_array[0]).w+(digits-1)+suffix<=(w.autoWidth?55:w.w),'Worst-case reading must fit native sizing or the fixed field')
      }
      if(w.widgetType==='IMG_DATE') {
        bounds(w.month_startX,w.month_startY,asset(w.month_en_array[0]))
        const size=asset(w.day_en_array[0])
        bounds(w.day_startX,w.day_startY,{w:2*size.w+w.day_space,h:size.h})
        assert(w.month_is_character && !w.day_is_character)
        assert(w.month_startY>=400 && w.month_startY+asset(w.month_en_array[0]).h<=450)
        assert(w.day_startY>=400 && w.day_startY+size.h<=450)
      }
      if(w.widgetType==='TIME_POINTER') {
        if(w.show_level===2) assert.equal(w.second_path,undefined,'No seconds hand in AOD')
        else assert.equal(w.second_path,'images/analog/second-awake.png')
        for(const hand of w.second_path?['hour','minute','second']:['hour','minute']) {
          const size=asset(w[hand+'_path'])
          assert.equal(size.w%2,1,'Pointer cutouts must have odd widths')
          const px=w[hand+'_posX'],py=w[hand+'_posY']
          assert(px>=0 && px<size.w && py>=0 && py<size.h)
          const radius=Math.hypot(Math.max(px,size.w-px),Math.max(py,size.h-py))
          bounds(w[hand+'_centerX']-radius,w[hand+'_centerY']-radius,{w:radius*2,h:radius*2})
          // Complications and date stay outside the complete hand sweep.
          for(const rect of complications) {
            const cx=w[hand+'_centerX'],cy=w[hand+'_centerY']
            const nearestX=Math.max(rect.x,Math.min(cx,rect.x+rect.w))
            const nearestY=Math.max(rect.y,Math.min(cy,rect.y+rect.h))
            assert(Math.hypot(cx-nearestX,cy-nearestY)>radius+2,`${layout} ${hand}: complication intersects full sweep: ${JSON.stringify(rect)}`)
          }
        }
      }
    }
    if(enabled) assert(widgets.some(w=>w.src==='images/analog/icons/DATE.png' && w.show_level===1))
  }
}
// Condition mapping, missing data, sunset boundaries and refresh after sync.
const expected=['partly-cloudy','rain','snow','sun','cloud','rain','snow','rain','snow','snow','rain','dust','sleet','fog','fog','storm','snow','dust','rain','hail','storm','rain','dust','dust','rain','unknown','moon-cloud','moon-rain','moon']
expected.forEach((name,index)=>{
  assert.equal(ctx.selectWeatherIcon({forecastData:{count:1,data:[{index}]}},sensorTime),name)
  asset(`images/analog/weather/${name}.png`)
})
for(const snapshot of [null,{}, {forecastData:{count:0,data:[]}}, {forecastData:{count:1,data:[{index:29}]}}, {forecastData:{count:1,data:[{index:'3'}]}}]) {
  assert.equal(ctx.selectWeatherIcon(snapshot,sensorTime),'unknown')
}
weatherSnapshot.forecastData.data[0].index=3
assert.equal(ctx.selectWeatherIcon(weatherSnapshot,{hour:17,minute:59}),'sun')
assert.equal(ctx.selectWeatherIcon(weatherSnapshot,{hour:18,minute:0}),'moon')
assert.equal(ctx.selectWeatherIcon(weatherSnapshot,{hour:5,minute:59}),'moon')
assert.equal(ctx.selectWeatherIcon(weatherSnapshot,{hour:6,minute:0}),'sun')
assert.equal(ctx.selectWeatherIcon(weatherSnapshot,{hour:25,minute:0}),'sun')
const resume=widgets.find(w=>w.widgetType==='WIDGET_DELEGATE').resume_call
resume()
assert(widgets.some(w=>w.src==='images/analog/weather/sun.png'))
weatherSnapshot.forecastData.data[0].index=10
resume()
assert(widgets.some(w=>w.src==='images/analog/weather/rain.png'))
weatherFailure=true
resume()
assert(widgets.some(w=>w.src==='images/analog/weather/unknown.png'))
weatherFailure=false
weatherSnapshot.forecastData.data[0].index=0
// Hollow interior is actual transparency, with a visible outline in both modes.
for(const mode of ['awake','sleep']) {
  const hand=asset(`images/analog/minute-${mode}.png`)
  const alpha=(x,y)=>hand.pixels[y*(1+hand.w*4)+1+x*4+3]
  assert.equal(alpha(6,50),0,'Minute hand interior must be transparent')
  assert(Array.from({length:6},(_,x)=>alpha(x,50)).some(a=>a>0),'Hollow minute hand requires an outline')
}
// Optional metric substitutions and animation remain supported, normal-display only.
// AOD differs in luminance, not the hour/minute silhouette or hollow outline.
for(const kind of ['hour','minute']) {
  const awake=asset(`images/analog/${kind}-awake.png`)
  const sleep=asset(`images/analog/${kind}-sleep.png`)
  assert.equal(awake.w,sleep.w)
  assert.equal(awake.h,sleep.h)
  for(let y=0;y<awake.h;y++) for(let x=0;x<awake.w;x++) {
    const alpha=y*(1+awake.w*4)+1+x*4+3
    assert.equal(awake.pixels[alpha],sleep.pixels[alpha],`${kind} thickness must match awake and AOD`)
  }
}
widgets.length=0
vm.runInContext("config.metrics=['STEP','HEART','CAL'];config.animation=true",ctx)
ctx.face.build()
assert.deepEqual(widgets.filter(w=>w.widgetType==='TEXT_IMG').map(w=>w.type),[1,4,5])
assert.deepEqual(widgets.filter(w=>w.widgetType==='IMG_CLICK').map(w=>w.type),[1,4,5])
const animation=widgets.find(w=>w.widgetType==='IMG_ANIM')
assert.equal(animation.show_level,1)
for(let i=0;i<animation.anim_size;i++) asset(`${animation.anim_path}/${animation.anim_prefix}_${i}.${animation.anim_ext}`)
const preview=asset(manifest.app.icon)
assert.equal(preview.w,266);assert.equal(preview.h,307)
// A native failure in optional complications must leave the core clock intact.
vm.runInContext("config.animation=false;config.date=true;config.aod=true;config.metrics=['STEP','BATTERY','WEATHER_CURRENT']",ctx)
for(const type of ['TEXT_IMG','IMG_DATE','IMG_CLICK']) {
  widgets.length=0
  failingWidget=type
  ctx.face.build()
  assert.equal(widgets.filter(w=>w.widgetType==='TIME_POINTER').length,2)
  assert(widgets.some(w=>w.src==='images/analog/dial-awake.png'))
  const failureLabel={TEXT_IMG:'metrics error',IMG_DATE:'date error',IMG_CLICK:'shortcuts error'}[type]
  assert(runtimeLogs.some(args=>String(args[0]).includes(failureLabel)))
}
failingWidget=null
widgets.length=0
vm.runInContext('config.secondHand=false',ctx)
ctx.face.build()
assert(widgets.filter(w=>w.widgetType==='TIME_POINTER').every(w=>w.second_path===undefined))
widgets.length=0
vm.runInContext('config.shortcuts=false',ctx)
ctx.face.build()
assert(!widgets.some(w=>w.widgetType==='IMG_CLICK'))
widgets.length=0
vm.runInContext('config.shortcuts=true',ctx)
data.BATTERY=0
ctx.face.build()
assert(widgets.some(w=>w.widgetType==='IMG_CLICK' && w.type===0),'Native action zero is a valid enum value')
data.BATTERY=2
// Dispatch happens on tap only; native launch failures cannot break the clock.
assert.equal(launches.length,0,'Calendar must not launch while building the face')
const calendar=widgets.find(w=>w.widgetType==='BUTTON')
assert.equal(calendar.click_func(),true)
assert.deepEqual(launches,[{appid:1,url:'ScheduleCalScreen',native:true}])
ctx.hmApp={startApp(){throw new Error('Unavailable native screen')}}
assert.equal(calendar.click_func(),false)
ctx.hmApp=undefined
assert.equal(calendar.click_func(),false)
ctx.hmApp=calendarLauncher
widgets.length=0
vm.runInContext('config.calendarShortcut=false',ctx)
ctx.face.build()
assert(!widgets.some(w=>w.widgetType==='BUTTON'))
// Real targets, invalid readings, leap years and daily temperature ranges.
assert.equal(ctx.gaugePercent(8670,10000),86.7)
assert.equal(ctx.gaugePercent(12000,10000),100)
for(const value of [null,NaN,-1,Infinity]) assert.equal(ctx.gaugePercent(value,100),0)
assert.equal(ctx.gaugePercent(50,0),0)
assert.equal(ctx.monthPercent(new Date(2024,1,29)),100)
assert.equal(ctx.monthPercent(new Date(2025,1,14)),50)
assert.equal(ctx.hasWeatherRange(weatherSnapshot),true)
for(const snapshot of [null,{}, {forecastData:{count:0,data:[]}},
  {forecastData:{count:1,data:[{low:26,high:16}]}},
  {forecastData:{count:1,data:[{low:null,high:16}]}}]) assert.equal(ctx.hasWeatherRange(snapshot),false)
assert.equal(ctx.hasWeatherRange({forecastData:{count:1,data:[{low:-10,high:-10}]}}),true)
for(const index of [-1,0,1,2]) {
  const arc=ctx.cornerArc({center:{x:195,y:225}},index)
  assert.equal(arc.center_x,195);assert.equal(arc.center_y,225)
  assert.equal(arc.radius,187);assert.equal(arc.end_angle-arc.start_angle,index===-1 || index===2?18:30)
}
for(const gauge of widgets.filter(w=>w.widgetType==='ARC_PROGRESS')) {
  assert.equal(gauge.show_level,1)
  assert.equal(gauge.radius,187)
  assert.equal(gauge.center_x,195);assert.equal(gauge.center_y,229,'Arcs must share the active dial center')
  if(gauge.color===0xff9544) {
    assert(gauge.start_angle>=81 && gauge.start_angle<=99)
    assert.equal(gauge.end_angle,99)
    assert.equal(gauge.level,100)
  } else {
    assert([81,125,25,261].includes(gauge.start_angle))
    assert.equal(gauge.end_angle-gauge.start_angle,[81,261].includes(gauge.start_angle)?18:30)
  }
  assert.equal(gauge.line_width,6)
  for(let angle=gauge.start_angle;angle<=gauge.end_angle;angle++) {
    const x=gauge.center_x+gauge.radius*Math.cos(angle*Math.PI/180)
    const y=gauge.center_y+gauge.radius*Math.sin(angle*Math.PI/180)
    bounds(x-3,y-3,{w:6,h:6})
    // Rounded display and complete hand clearance, including the airy layout.
    const nearX=Math.min(304,Math.max(86,x)),nearY=Math.min(364,Math.max(86,y))
    assert(Math.hypot(x-nearX,y-nearY)+3<86,'Gauge clipped by rounded screen')
    for(const cy of [225,229]) assert(Math.hypot(x-195,y-cy)>140,'Gauge intersects hand sweep')
  }
}
// Documented timers are lifecycle-bound, handle zero is valid, no AOD updates.
let screen='WATCHFACE',nextTimer=0
const scheduled=new Map()
ctx.hmSetting={screen_type:{WATCHFACE:'WATCHFACE'},getScreenType(){return screen}}
ctx.timer={createTimer(delay,repeat,callback,options){
  assert(options && typeof options==='object')
  const id=nextTimer++;scheduled.set(id,{delay,repeat,callback});return id
},stopTimer(id){scheduled.delete(id)}}
assert.equal(ctx.secondsAngle(150),0.9)
assert.equal(ctx.secondsAngle(60000),0)
assert.equal(ctx.secondsAngle(-1),359.994)
widgets.length=0
vm.runInContext('config.secondHand=true;config.smoothSeconds=true;config.gauges=true',ctx)
ctx.face.build()
assert.equal(scheduled.size,2,'One sweep timer and one slow gauge timer')
const delegate=widgets.find(w=>w.widgetType==='WIDGET_DELEGATE')
delegate.resume_call();assert.equal(scheduled.size,2,'Repeated resume must not duplicate timers')
stepReading.current=14000;batteryReading.current=0
const gaugeTick=[...scheduled.values()].find(t=>t.repeat===5000).callback
gaugeTick()
assert.equal(widgets.find(w=>w.color===0xff8471).level,100)
assert.equal(widgets.find(w=>w.color===0x7ed3a5).level,0)
stepReading.target=0;gaugeTick()
assert.equal(widgets.find(w=>w.color===0xff8471).level,0)
const gradient=widgets.find(w=>w.src==='images/analog/gradient-2.png')
assert(gradient && gradient.w>1 && gradient.h>1,'Gradient IMG must have full drawing bounds before its source changes')
weatherFailure=true;gaugeTick()
assert.equal(gradient.src,'images/analog/tap.png')
weatherFailure=false;gaugeTick()
assert.equal(gradient.src,'images/analog/gradient-2.png')
assert([...scheduled.values()].some(t=>t.repeat===20),'Seconds request a 20 ms cadence')
assert(widgets.filter(w=>w.widgetType==='TIME_POINTER').every(w=>w.second_path===undefined))
const sweep=widgets.find(w=>w.src==='images/analog/second-awake.png')
assert.equal(sweep.pos_x,192);assert.equal(sweep.pos_y,91)
assert.equal(sweep.center_x,195);assert.equal(sweep.center_y,229)
const staleCallbacks=[...scheduled.values()].map(t=>t.callback)
screen='AOD'
staleCallbacks.forEach(callback=>callback())
assert.equal(scheduled.size,0)
delegate.resume_call();assert.equal(scheduled.size,0)
screen='WATCHFACE'
delegate.resume_call();assert.equal(scheduled.size,2)
delegate.pause_call();assert.equal(scheduled.size,0)
delegate.resume_call();ctx.face.onDestroy();assert.equal(scheduled.size,0)
staleCallbacks.forEach(callback=>callback());assert.equal(scheduled.size,0)
widgets.length=0
vm.runInContext('config.gauges=false',ctx)
ctx.face.build()
assert(!widgets.some(w=>w.widgetType==='ARC_PROGRESS'))
assert(!widgets.some(w=>w.widgetType==='TEXT_IMG' && [data.WEATHER_LOW,data.WEATHER_HIGH].includes(w.type)))
ctx.face.onDestroy()
// The default curved layout uses real sensor values and per-glyph IMG rotation.
for(const layoutName of ['minimal','airy']) {
  const layout=vm.runInContext(`layouts.${layoutName}`,ctx)
  const calendarIcon=asset('images/analog/icons/DATE.png'),weatherIcon=asset('images/analog/weather/partly-cloudy.png')
  assert.equal(layout.date.iconY+calendarIcon.h/2,layout.center.y+170,'Calendar retains its downward optical offset')
  assert.equal(layout.slots[2].weatherGroup.centerX,layout.center.x,'Weather group centers on the clock')
  const weatherArc=ctx.cornerArc(layout,2)
  for(const [position,angle] of [[layout.slots[2].rangeLow,weatherArc.start_angle],[layout.slots[2].rangeHigh,weatherArc.end_angle]]) {
    const end=ctx.arcPoint(weatherArc,angle)
    const gap=Math.hypot(position.x+19-end.x,position.y+6-end.y)
    assert(gap>=24 && gap<=30,'Low/high labels must clear each top arc end even for signed three-digit values')
  }
  assert.equal(layout.slots[2].weatherGroup.gap,6,'Weather group retains a compact icon/text gap')
  for(const index of [-1,0,1,2]) {
    const texts=index===-1?['JAN01','FEB29','MAR31','APR30','MAY31','JUN30','JUL31','AUG14','SEP30','OCT31','NOV30','DEC31']:['0','99999','100%']
    for(const text of texts) {
      const glyphs=ctx.curvedGlyphs(layout,index,text)
      assert.equal(glyphs.length,text.length)
      for(const glyph of glyphs) {
        const size=asset(glyph.src)
        assert.equal(glyph.center_x-glyph.pos_x,size.w/2,'Rotated glyph pivot must match the generated cell width')
        assert.equal(glyph.center_y-glyph.pos_y,size.h/2,'Rotated glyph pivot must match the generated cell height')
        const theta=glyph.angle*Math.PI/180
        for(const dx of [-size.w/2,size.w/2]) for(const dy of [-size.h/2,size.h/2]) {
          const x=glyph.center_x+dx*Math.cos(theta)-dy*Math.sin(theta)
          const y=glyph.center_y+dx*Math.sin(theta)+dy*Math.cos(theta)
          bounds(x,y,{w:0,h:0})
          const nearX=Math.min(304,Math.max(86,x)),nearY=Math.min(364,Math.max(86,y))
          assert(Math.hypot(x-nearX,y-nearY)<86,'Rotated glyph clips a rounded corner')
          assert(Math.hypot(x-layout.center.x,y-layout.center.y)>194,'Glyph overlaps the outward gauge or hand sweep')
          const hit=index===-1?layout.date.curveBounds:ctx.shortcutBounds(layout.slots[index],text.endsWith('%')?'BATTERY':'STEP')
          assert(x>=hit.x && x<=hit.x+hit.w && y>=hit.y && y<=hit.y+hit.h,'Tap area must cover curved glyph corners')
        }
      }
    }
    if(index===-1) continue
    const png=asset(`images/analog/gradient-${index}.png`)
    const position=ctx.gradientPosition(layout,index)
    assert.equal(position.w,png.w);assert.equal(position.h,png.h)
    if(index===2) {
      const crownX=layout.center.x-position.x,crownY=layout.center.y-187-position.y
      assert(png.pixels[crownY*(1+png.w*4)+1+crownX*4+3]>240,'Top gradient crown must survive cardinal-extremum cropping')
    }
    const colors=new Set()
    for(let y=0;y<png.h;y++) for(let x=0;x<png.w;x++) {
      const p=y*(1+png.w*4)+1+x*4
      if(png.pixels[p+3]>240) colors.add(png.pixels.subarray(p,p+3).toString('hex'))
    }
    assert(colors.size>40,'Weather scale requires a continuous gradient, not two flat bands')
  }
}
widgets.length=0
stepReading.current=8670;stepReading.target=10000;batteryReading.current=75
vm.runInContext('config.gauges=true;config.curvedDetails=true;config.calendarShortcut=true',ctx)
ctx.face.build()
assert.deepEqual(widgets.filter(w=>w.widgetType==='TEXT_IMG').map(w=>w.type),[data.WEATHER_CURRENT,data.WEATHER_LOW,data.WEATHER_HIGH])
const curvedImages=widgets.filter(w=>w.widgetType==='IMG' && w.w===390 && w.h===450 &&
  (/\/metric\/\d.png$/.test(w.src) || w.src==='images/analog/percent.png'))
assert.equal(curvedImages.length,9)
assert(!widgets.some(w=>w.widgetType==='IMG_DATE'),'Default date must follow the arc')
assert.equal(widgets.filter(w=>w.src && w.src.includes('/letters/')).length,3)
assert.equal(ctx.curvedDateLabel(new Date(2024,1,29)),'FEB29')
assert.equal(ctx.curvedDateLabel(new Date(2026,0,1)),'JAN01')
assert.equal(ctx.curvedDateLabel(new Date(NaN)),'')
const dateTap=widgets.find(w=>w.widgetType==='BUTTON')
const conditionIcon=widgets.find(w=>w.src && w.src.includes('/weather/'))
const dateIcon=widgets.find(w=>w.src==='images/analog/icons/DATE.png')
assert.equal(dateIcon.x+9,195,'Calendar icon centers below the clock')
const poleLayout=vm.runInContext('layouts[config.layout]',ctx)
const dotX=poleLayout.center.x,dotY=poleLayout.center.y-150
assert(Math.hypot(dotX-Math.max(conditionIcon.x,Math.min(dotX,conditionIcon.x+26)),
  dotY-Math.max(conditionIcon.y,Math.min(dotY,conditionIcon.y+22)))>4.6,'Grouped weather icon must clear the top dot marker')
assert(dateIcon.y-(poleLayout.center.y+150)>4.6,'Calendar icon must clear the bottom dot marker')
const currentTemperature=widgets.find(w=>w.widgetType==='TEXT_IMG' && w.type===data.WEATHER_CURRENT)
const temperatureAssets=[...currentTemperature.font_array,currentTemperature.unit_en,currentTemperature.imperial_unit_en,currentTemperature.negative_image]
for(const src of temperatureAssets) {
  const png=asset(src)
  let lastInk=0
  for(let y=0;y<png.h;y++) for(let x=0;x<png.w;x++) {
    if(png.pixels[y*(1+png.w*4)+1+x*4+3]) lastInk=Math.max(lastInk,y)
  }
  assert(conditionIcon.x+26+4<=currentTemperature.x,'Weather icon must stay beside native temperature ink')
  assert(currentTemperature.y+lastInk<dotY-3.6,'Native temperature ink must clear the top dot marker')
}
const nativeMarker=widgets.find(w=>w.widgetType==='IMG_POINTER')
assert(nativeMarker && nativeMarker.type===data.WEATHER_CURRENT)
assert.equal(nativeMarker.start_angle,-9);assert.equal(nativeMarker.end_angle,9)
assert.equal(nativeMarker.invalid_visible,0);assert.equal(nativeMarker.show_level,1)
assert.equal(nativeMarker.center_x,195);assert.equal(nativeMarker.center_y,229)
assert.equal(nativeMarker.y-4,187,'Dot must rotate on the weather arc radius')
const stepsIcon=widgets.find(w=>w.src==='images/analog/icons/STEP.png')
const batteryIcon=widgets.find(w=>w.src==='images/analog/icons/BATTERY.png')
assert.equal(stepsIcon.x+9+batteryIcon.x+9,390)
assert.equal(stepsIcon.y,batteryIcon.y)
const activeLayout=vm.runInContext('layouts[config.layout]',ctx)
const dateBounds=activeLayout.date.curveBounds
assert(dateTap && dateTap.x<=dateBounds.x && dateTap.x+dateTap.w>=dateBounds.x+dateBounds.w &&
  dateTap.y<=dateBounds.y && dateTap.y+dateTap.h>=dateBounds.y+dateBounds.h,'Calendar tap region must cover the bottom curved date')
const shortDate=ctx.cornerArc(activeLayout,-1),shortWeather=ctx.cornerArc(activeLayout,2),longSide=ctx.cornerArc(activeLayout,0)
assert.equal((shortDate.end_angle-shortDate.start_angle)/(longSide.end_angle-longSide.start_angle),0.6)
assert.equal((shortWeather.end_angle-shortWeather.start_angle)/(longSide.end_angle-longSide.start_angle),0.6)
const monthGauge=widgets.find(w=>w.widgetType==='ARC_PROGRESS' && w.color===0xff9544)
const monthCaps=widgets.filter(w=>w.src==='images/analog/cap-DATE.png')
const monthEnd=ctx.arcPoint(shortDate,monthGauge.start_angle)
assert(Math.hypot(monthCaps[1].x+3-monthEnd.x,monthCaps[1].y+3-monthEnd.y)<0.001,'Short-arc cap must use its actual 18-degree sweep')
assert.equal(dateIcon.show_level,1)
assert(curvedImages.every(w=>w.show_level===1 && Number.isFinite(w.angle)))
stepReading.current=null
const liveTick=[...scheduled.values()].find(t=>t.repeat===5000).callback
liveTick()
assert(curvedImages.slice(0,4).every(w=>w.src==='images/analog/tap.png'),'Invalid steps must clear the previous reading')
stepReading.current=0;liveTick()
assert(curvedImages.some(w=>w.src==='images/analog/metric/0.png'),'Zero steps must remain visible')
ctx.face.onDestroy();assert.equal(scheduled.size,0)
// Calendar fill grows from the left cap to the right across a real month.
const runtimeDate=vm.runInContext('Date',ctx)
let previousTip=-Infinity
for(const day of [1,15,31]) {
  ctx.Date=class extends runtimeDate {
    constructor(...args) { if(args.length) super(...args); else super(2026,0,day) }
  }
  widgets.length=0
  ctx.face.build()
  const fill=widgets.find(w=>w.widgetType==='ARC_PROGRESS' && w.color===0xff9544)
  const caps=widgets.filter(w=>w.src==='images/analog/cap-DATE.png')
  assert.equal(fill.end_angle,99,'Calendar left endpoint must stay fixed')
  assert(Math.abs(fill.start_angle-(99-18*day/31))<0.000001)
  assert.equal(fill.level,100)
  assert(caps[0].x<caps[1].x,'Calendar begins at the left cap')
  assert(caps[1].x>previousTip,'Calendar tip must advance toward the right')
  previousTip=caps[1].x
  if(day===31) assert.equal(fill.start_angle,81,'Last day fills the complete 18-degree arc')
  ctx.face.onDestroy()
}
ctx.Date=class extends runtimeDate {
  constructor(...args) { if(args.length) super(...args); else super(NaN) }
}
widgets.length=0;ctx.face.build()
assert.equal(widgets.find(w=>w.widgetType==='ARC_PROGRESS' && w.color===0xff9544).level,0)
assert(!widgets.some(w=>w.src==='images/analog/cap-DATE.png'),'Unavailable date must not paint progress caps')
ctx.face.onDestroy();ctx.Date=runtimeDate
// Center the native-width weather group across sign/digit/unit sizing changes.
widgets.length=0;ctx.face.build()
const groupedReading=widgets.find(w=>w.widgetType==='TEXT_IMG' && w.type===data.WEATHER_CURRENT)
const groupedIcon=widgets.find(w=>w.src && w.src.includes('/weather/'))
for(const width of [27,38,44,49,55]) {
  nativeTemperatureWidth=width;ctx.face.refreshMetrics()
  assert.equal(groupedReading.w,width)
  assert.equal(groupedReading.x-groupedIcon.x-26,4)
  assert.equal((groupedIcon.x+groupedReading.x+groupedReading.w)/2,194)
  assert.equal(groupedReading.y-groupedIcon.y,1)
}
geometryUnavailable=true;ctx.face.refreshMetrics()
assert.equal(groupedReading.w,55)
assert.equal((groupedIcon.x+groupedReading.x+groupedReading.w)/2,194)
geometryUnavailable=false;nativeTemperatureWidth=38;ctx.face.onDestroy()
widgets.length=0;vm.runInContext('config.nativeWeatherMarker=false',ctx);ctx.face.build()
assert(!widgets.some(w=>w.widgetType==='IMG_POINTER'))
ctx.face.onDestroy()
console.log('PASS: top weather/bottom date, 60% pole arcs/caps, gradient crown/bounds, curved glyphs/taps, native units/fallback, real targets, date rollover, 20 ms sweep lifecycle, rounded-screen/hand/dot clearance and AOD isolation.')
