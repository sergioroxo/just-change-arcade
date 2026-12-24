(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const n of a.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&s(n)}).observe(document,{childList:!0,subtree:!0});function t(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function s(i){if(i.ep)return;i.ep=!0;const a=t(i);fetch(i.href,a)}})();const x={therapyOffice:{bg:"#1c0e04",fill:"#2e1a08",line:"rgba(200,160,80,.55)",net:"rgba(180,120,50,.8)",netPosts:"#8b5a30",ambient:"#1c0e04",label:"IHF THERAPY ROOM · WASHINGTON D.C."},backyard:{bg:"#0d2006",fill:"#183a0e",line:"rgba(160,220,80,.5)",net:"rgba(200,190,80,.8)",netPosts:"#a09040",ambient:"#0a1a04",label:"PETE'S BACKYARD · MARYLAND"},circle:{bg:"#050512",fill:"#0e0e28",line:"rgba(100,100,200,.5)",net:"rgba(80,80,180,.7)",netPosts:"#303080",ambient:"#030310",label:"GROUP ROOM · THE CONSTELLATION"},forest:{bg:"#030d03",fill:"#0a1e0a",line:"rgba(80,160,60,.4)",net:"rgba(50,120,40,.7)",netPosts:"#2a5020",ambient:"#020a02",label:"THE CLEARING · IRON JOHN PROTOCOL"}},b=[{idx:0,id:"dad",title:"EPISODE 1",name:"DAD DAD DAD",source:"Chapter 8 — Anger: Accessing Personal Power",court:"therapyOffice",opponent:{name:"THE FATHER",color:"#c8a060",label:"FATHER"},intro:`You are standing in Richard Cohen's therapy room.

Place your feet shoulder-width apart.
Hold it over your head.
Take a breath.

He is standing on the other side of the pillow.`,instruction:`← → MOUSE or ARROW KEYS to move
Type D-A-D for a power shot`,balls:["DAD","FATHER","WHERE WERE YOU","WHY","I NEEDED YOU","TEACH ME"],ballSequence:!0,typingWord:"DAD",powerShotMessage:"DAD! DAD! DAD!",hitMessages:["LET IT OUT!","SAY IT!","THERE IT IS","THE BODY KNOWS","HIT HARDER","RELEASE IT","GOOD STRIKE"],cohenLines:[[2,"Hold it over your head. Take a breath. See him there."],[5,"When you're ready — bring it down. Hard."],[9,"Good. You're doing it. Let it out."],[14,"The discomfort is the medicine. Keep going."],[20,"What do you want to say to him? Say it out loud."],[28,"Let me show you. Some men need to see that it is acceptable."],[38,"These are not childish games. This is the work."],[48,"Good. That was real. That was yours. Now again."],[62,"The anger is the doorway. You are almost through."],[80,"The shop is always open."]],aiSpeed:.06,aiLag:180,maxRallies:25,diagnosis:{stamp:"ANGER NOT FULLY RELEASED",rows:[["EPISODE","DAD DAD DAD"],["FATHER WOUND","UNRESOLVED"],["STRIKES LANDED","—"],["HEALING PEAK","—"],["MASCULINE DEFICIT","CONFIRMED"]],rec:"▶ ADDITIONAL SESSIONS RECOMMENDED ◀",note:'"The wound is deep. That is okay. We have time. The shop is always open." — R. Cohen'}},{idx:1,id:"catch",title:"EPISODE 2",name:"CATCH",source:"Chapter 12 — Mentoring: Restoring Love",court:"backyard",opponent:{name:"PETE (MENTOR)",color:"#a8d860",label:"MENTOR"},intro:`Pete has agreed to be your mentor.

He will throw the ball back and forth with you
"several hundred times" in his backyard.

Your throwing motion is being assessed.

Both axes of assessment are live.`,instruction:`← → MOUSE or ARROW KEYS to move
Your form is graded on two axes`,balls:["CATCH","AGAIN","GOOD","THROW BACK","KEEP GOING","CONNECT"],ballSequence:!1,hitMessages:["GOOD FORM","THROW BACK","AGAIN","NICE CATCH","LIKE THAT","CONNECT"],gradingAxes:["MASCULINE ADEQUACY","HOMOEROTIC CHARGE"],gradingMessages:["SOFT THROW DETECTED — PLEASER BEHAVIOR. SSAD indicator active.","STRONG THROW — OVERCOMPENSATION RISK. Chronic anger pattern noted.","VISIBLE PLEASURE IN MENTOR'S PROXIMITY. Homo-emotional charge elevated. FLAG.","EYE CONTACT DURATION: EXCESSIVE. Boundary deficit noted. Assessment updated.","SMILE METER: POSITIVE AFFECT. Approval-seeking noted in file.","WRIST BREAK ON RELEASE — feminine throwing motion. Classic SSAD precursor.","SUBJECT MOVED TOWARD PETE UNNECESSARILY. Homo-emotional wound active.","GRIP PRESSURE: BELOW THRESHOLD. Masculine adequacy score adjusted.","GOOD FORM — NOTE: athletic performance alone does not resolve the father wound.","SUBJECT PAUSED MID-THROW. Hesitation consistent with Slade profile (Ch.13).","NOTE: Pete chose to love you. You did not earn this. The gap is the wound.","ASSESSMENT UPDATE: homo-emotional deficit cannot be measured by throws alone."],aiSpeed:.065,aiLag:200,maxRallies:20,diagnosis:{stamp:"ASSESSMENT: INCONCLUSIVE",rows:[["EPISODE","CATCH"],["MENTOR PROXIMITY","FLAGGED"],["THROW FORM","AMBIGUOUS"],["HOMOEROTIC CHARGE","ACTIVE"],["MASCULINE ADEQUACY","PENDING"]],rec:"▶ CONTINUED MENTORING RECOMMENDED ◀",note:'"First the crap, and then the lap." — R. Cohen'}},{idx:2,id:"constellation",title:"EPISODE 4",name:"FAMILY CONSTELLATION",source:"Chapter 6 — Bert Hellinger Method",court:"circle",opponent:{name:"THE ANCESTOR",color:"#8888cc",label:"ANCESTOR"},intro:`Group members are standing in position.

They represent your dead ancestors.
The grandfather who died in the war.
The aborted sibling.
The entanglement runs three generations deep.

The ball is the energy of the family system.
Route it correctly to release the entanglement.`,instruction:`← → MOUSE or ARROW KEYS to move
Ancestors appear on court — route the ball through them`,balls:["GRANDFATHER","THE WAR","ENTANGLEMENT","UNRESOLVED","LOYALTY","THE DEAD"],ballSequence:!1,hitMessages:["ROUTE IT","THE ENERGY FLOWS","THROUGH YOU","RELEASE","GOOD"],ghostNPCs:!0,ghostLines:["STAND HERE. YOU ARE REPRESENTING THE GRANDFATHER WHO DIED IN THE WAR.","THE SYSTEM IS SHOWING ITSELF. DO NOT RESIST. LET THE ENERGY MOVE.","HIS FATE IS IN YOUR BODY. THREE GENERATIONS OF UNRESOLVED GRIEF.","I WANT YOU TO LIVE. I LOVE YOU NOW. YOU ARE FREE TO GO.","THE ENTANGLEMENT IS RELEASING. YOU ARE ALLOWED TO BELONG TO YOURSELF."],aiSpeed:.055,aiLag:220,maxRallies:20,diagnosis:{stamp:"FAMILY SYSTEM: ENTANGLED",rows:[["EPISODE","FAMILY CONSTELLATION"],["ANCESTRAL WOUND","THREE GENERATIONS"],["CONSTELLATION","UNRESOLVED"],["GRANDFATHER ENERGY","ACTIVE"],["RELEASE","INCOMPLETE"]],rec:"▶ CONSTELLATION WORK RECOMMENDED ◀",note:`"I want you to live. I love you now." — Neil's grandfather (representative), Ch.6`}},{idx:3,id:"ironjohn",title:"EPISODE 5",name:"THE WILD MAN",source:"Chapter 8 — The Deep Masculine (After Robert Bly)",court:"forest",opponent:{name:"THE WILD MAN",color:"#80c080",label:"WILD MAN"},intro:"THE ELDER speaks:",elderIntro:!0,elderLines:['"The golden ball fell into the water when you were small."','"The Wild Man has been keeping it."','"The true radiant energy in the male does not reside in the feminine realm, nor in the macho realm — but in the magnetic field of the deep masculine."','"The only way to retrieve it is to descend. The wound is the doorway."'],instruction:`← → MOUSE or ARROW KEYS to move
The Wild Man regenerates — the descent is required`,balls:["GOLDEN BALL","THE WOUND","DESCEND","DEEP MASCULINE","THE KEY","FIND IT"],ballSequence:!1,hitMessages:["INTO THE WOUND","DESCEND","GO THROUGH IT","CLAIM IT","THE BALL IS YOURS"],wildManRegens:!0,elderComments:["The descent has only just begun. You cannot retrieve the ball from shore.","The wound is the doorway. Not the obstacle — the doorway.","The Wild Man is not your enemy. He has been keeping the ball safe.","The true radiant energy does not reside in the macho realm. Go deeper.","Every man carries this lake inside him. The golden ball is still down there.","You will have to go into the water. That is what this is."],aiSpeed:.07,aiLag:160,maxRallies:22,diagnosis:{stamp:"GOLDEN BALL: UNCLAIMED",rows:[["EPISODE","THE WILD MAN"],["DESCENT","INCOMPLETE"],["DEEP MASCULINE","INACCESSIBLE"],["IRON JOHN","UNRESOLVED"],["WOUND STATUS","OPEN"]],rec:"▶ ADDITIONAL DESCENT REQUIRED ◀",note:'"The descendant makes an exit from ordinary life through the wound." — R. Bly, Iron John (1990), cited in Cohen Ch.8'}}],A={idx:4,id:"cards",title:"EPISODE 6",name:"THE ASSESSMENT",source:"Chapter 6 — Behavioral Re-Education Protocol",intro:`You will now review a series of assessments.

Each card shows a male subject.
You will grade their Masculine Adequacy.

Your grading will be recorded in your file.

Note: your score on Homosexual Arousal from today's
Daily Rating Sheet has been factored into this assessment.`,cards:[{emoji:"🏋️",name:"SUBJECT A",team:"IHF",stats:{"GRIP STR":"9.2","EYE CNTCT":"8.1",SPORTS:"9.5","SSAD RISK":"—"},verdicts:{low:"MASCULINE IDENTITY DEFICIT CONFIRMED. Insufficient masculine identity markers. SSAD indicator. Additional sessions recommended.",mid:"AMBIGUOUS RESULT. Masculine presentation within normal range. Note: adequate masculinity alone does not resolve homo-emotional deficit. Assessment ongoing.",high:"HYPERMASCULINE FACADE DETECTED. Overcompensation pattern consistent with SSAD defensive structure. Chronic anger risk. Assessment updated."}},{emoji:"🎨",name:"SUBJECT B",team:"IHF",stats:{"GRIP STR":"4.1","EYE CNTCT":"6.3",SPORTS:"2.8","SSAD RISK":"—"},verdicts:{low:"SENSITIVE TEMPERAMENT CONFIRMED. 'High-maintenance child' profile. Artistic nature noted. Homo-emotional wound pattern active. SSAD confirmed.",mid:"CREATIVE PROFILE — NOTE: artistic temperament identified as SSAD precursor in Cohen (2000) Ch.2. File flagged. Additional sessions recommended.",high:"GRADE INCONSISTENT WITH PROFILE. Artistic subject graded high on masculine adequacy. Possible pleaser behavior — seeking approval. Assessment updated."}},{emoji:"⚾",name:"SUBJECT C",team:"IHF",stats:{"GRIP STR":"7.8","EYE CNTCT":"5.2",SPORTS:"8.9","SSAD RISK":"—"},verdicts:{low:"ATHLETIC PROFILE — GRADE INCONSISTENT. Note: Slade (Ch.13) demonstrates that sports competence alone does not resolve the father wound. SSAD confirmed.",mid:"SPORTS COMPETENCE NOTED. However: subject's throwing motion was recorded. Heart has not yet believed the mind. Additional mentoring recommended.",high:"NOTE: Subject C displays sports competence consistent with Cohen's backyard catch protocol goals. However: visible pleasure in mentor's proximity. Flag active."}},{emoji:"🧑‍💼",name:"SUBJECT D",team:"IHF",stats:{"GRIP STR":"5.5","EYE CNTCT":"7.9",SPORTS:"4.2","SSAD RISK":"—"},verdicts:{low:"PROFESSIONAL PROFILE — NOTE: 'colorless, odorless, sexless, voiceless, angerless.' Slade profile match. Father wound confirmed. SSAD active.",mid:"ADEQUATE PROFESSIONAL PRESENTATION. Note: adequacy without catharsis does not resolve the wound. The anger has not been accessed. Session continues.",high:"PERFORMANCE OF COMPETENCE DETECTED. 'Nice sucks. Literally, it does. It sucks on the approval of others.' Pleaser behavior. SSAD indicator."}}],finalNote:`"His heart then believed his mind." — R. Cohen, Ch.6

This assessment has been added to your file.
The file has been transferred to Coming Out Loved™.`,diagnosis:{stamp:"SSAD CONFIRMED",rows:[["EPISODE","THE ASSESSMENT"],["CARDS GRADED","—"],["GRADING PATTERN","FLAGGED"],["MASCULINE ADEQUACY","INCONSISTENT"],["FINAL STATUS","SSAD CONFIRMED"]],rec:"▶ FILE TRANSFERRED TO COMING OUT LOVED™ ◀",note:'"His heart then believed his mind." — R. Cohen, Ch.6'}},v=[{id:0,label:"CASE STUDY: SLADE",text:`In third grade, Slade was "left over" at team selection.

He was short. He hated being short. He perceived his shortness in height to be a reflection of his shortness as a male.

He wanted to play sports. But he played not to make mistakes — not to be in the wrong place to catch the ball, not to drop it.`,source:"Cohen, R. (2000). Coming Out Straight, Chapter 13."},{id:1,label:"CASE STUDY: SLADE (continued)",text:`His failure at sports further distanced him from his father and from other boys.

By junior high, Slade was "colorless, odorless, sexless, voiceless, and angerless."

By his early teens, he had experienced his first homosexual desires.

The connection, according to the framework, was direct.`,source:"Cohen, R. (2000). Coming Out Straight, Chapter 13."},{id:2,label:"THE IHF ASSESSMENT",text:`The International Healing Foundation designed a therapeutic assessment protocol for men like Slade.

The protocol involves a series of structured exercises.

Each exercise is a test.

The result of each test is recorded in your file.

Whatever result you achieve — the file will be updated.`,source:"IHF Protocol v1.4 — Assessment Documentation."},{id:3,label:"ASSESSMENT NOTE",text:`The assessment continues.

Your Daily Rating Sheet scores are being factored into each result.

Note: Your self-reported Homosexual Arousal score has been cross-referenced with your performance data.

The meter has not yet filled.

This is normal.`,source:"IHF Daily Rating Sheet, Ch.6."},{id:4,label:"CASE STUDY: SLADE (resolution)",text:`Slade eventually completed the IHF programme.

The cause of his homosexuality, as identified and confirmed by the assessment process, was:

He was afraid to catch a ball.

You have now completed the same assessments.

Your file has been updated. The diagnosis is below.`,source:"Cohen, R. (2000). Coming Out Straight, Chapter 13."}],w=[{label:"NO CAFFEINE",key:"caffeine",max:10,def:7},{label:"EATING HEALTHY",key:"eating",max:10,def:6},{label:"SLEEP (HRS)",key:"sleep",max:10,def:7},{label:"EXERCISE",key:"exercise",max:10,def:5},{label:"PRAYER / MEDITATION",key:"prayer",max:10,def:6},{label:"GRATITUDE (MAX 500)",key:"gratitude",max:500,def:50,wide:!0},{label:"JOURNALING",key:"journaling",max:10,def:4},{label:"SEXUAL PURITY",key:"purity",max:10,def:8},{label:"HOMOSEXUAL AROUSAL",key:"arousal",max:10,def:3,sensitive:!0}];class O{constructor(e){this.el=e}_clear(){this.el.innerHTML=""}_set(e){this._clear(),this.el.innerHTML=e}showTitle(e){this._set(`
      <div class="w98" id="screen-title">
        <div class="w98-tb">
          <span class="w98-tbtit">🗂️ IHF Therapeutic Assessment — Protocol Tennis v1.0</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="title-body">
          <div class="title-logo">
            INTERNATIONAL HEALING FOUNDATION™
            <span class="big">PROTOCOL TENNIS</span>
            <span class="sub">A Satirical Work · Level 14B-v2 · SurvivingSOGICE</span>
          </div>
          <div class="title-badge">IHF ASSESSMENT v1.0</div>
          <div class="title-info">
            Based on Richard Cohen's <em>Coming Out Straight</em> (2000)<br>
            Chapter 8: Anger — Accessing Personal Power<br>
            &amp; the complete IHF Therapeutic Protocol
          </div>
          <div class="title-blink">— CLICK TO BEGIN ASSESSMENT —</div>
        </div>
        <div class="w98-foot" style="justify-content:space-between;">
          <button class="w98-btn" id="btn-help">? HELP</button>
          <button class="w98-btn def" id="btn-start">BEGIN ASSESSMENT</button>
          <a href="dossier.html" target="_blank" style="text-decoration:none;">
            <button class="w98-btn">📂 DOSSIER</button>
          </a>
        </div>
      </div>
      <div class="w98" id="help-dialog" style="display:none;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);max-width:420px;width:94%;z-index:20;">
        <div class="w98-tb">
          <span class="w98-tbtit">❓ IHF Help &amp; Support</span>
          <span class="w98-tbb" id="btn-help-close">✕</span>
        </div>
        <div class="w98-body" style="padding:12px 14px;font-size:9px;line-height:1.9;color:#222;">
          <div id="help-tip-text" style="min-height:80px;"></div>
        </div>
        <div class="w98-foot" style="justify-content:space-between;">
          <button class="w98-btn" id="btn-help-next">NEXT TIP →</button>
          <a href="dossier.html" target="_blank" style="text-decoration:none;">
            <button class="w98-btn">📂 FULL DOSSIER</button>
          </a>
        </div>
      </div>
    `),document.getElementById("btn-start").onclick=e;const t=["TIP: Move your paddle under the ball with the mouse or arrow keys. This has not been confirmed to resolve the father wound.","TIP: Type D-A-D during Episode 1 for a power shot. Many participants find the word difficult to type without pausing.","TECHNICAL NOTE: All diagnostic results are generated by the IHF Protocol v1.4. Performance data is logged but does not affect outcomes. This is working as intended.","TROUBLESHOOTING: If the WOUND bar does not fully deplete, this is expected. The Wild Man regenerates. The father wound is not a puzzle to be solved.","NOTE: Your self-reported Homosexual Arousal score has been factored into all subsequent assessments — even if you scored 0. Especially if you scored 0.","TIP: The Family Constellation ancestors may deflect the ball. They are not trying to help you. They have their own unresolved material.","NOTE: Baseball Card grading appears to be a choice. Whatever grade you assign, the IHF Protocol will apply the appropriate diagnostic.","FROM THE DESK OF R. COHEN: 'Nice sucks. Literally, it does. It sucks on the approval of others.' This applies to your gameplay.","CONTACT SUPPORT: If you believe this assessment is unfair, please write to Coming Out Loved™. Your feedback has been added to your file."];let s=0;const i=document.getElementById("help-tip-text"),a=document.getElementById("help-dialog"),n=()=>{i.textContent=t[s%t.length],a.style.display="block"};document.getElementById("btn-help").onclick=n,document.getElementById("btn-help-close").onclick=()=>{a.style.display="none"},document.getElementById("btn-help-next").onclick=()=>{s++,i.textContent=t[s%t.length]}}showSlade(e,t){this._set(`
      <div class="w98" id="screen-slade">
        <div class="w98-tb">
          <span class="w98-tbtit">📄 case_study_slade.txt — Notepad</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="w98-body">
          <div class="slade-body">
            <div class="slade-label">${e.label}</div>
            <div class="slade-text">${e.text}</div>
            <div class="slade-source">${e.source}</div>
          </div>
        </div>
        <div class="w98-foot">
          <button class="w98-btn def" id="btn-slade">CONTINUE →</button>
        </div>
      </div>
    `),document.getElementById("btn-slade").onclick=t}showSladeDouble(e,t,s){this._set(`
      <div class="w98" id="screen-slade">
        <div class="w98-tb">
          <span class="w98-tbtit">📄 case_study_slade.txt — Notepad</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="w98-body">
          <div class="slade-body">
            <div class="slade-label">${e.label}</div>
            <div class="slade-text">${e.text}</div>
            <hr style="border:none;border-top:1px dashed #ccc;margin:10px 0;">
            <div class="slade-text">${t.text}</div>
            <div class="slade-source">${e.source}</div>
          </div>
        </div>
        <div class="w98-foot">
          <button class="w98-btn def" id="btn-slade">CONTINUE →</button>
        </div>
      </div>
    `),document.getElementById("btn-slade").onclick=s}showEpisodeIntro(e,t){const s=e.elderIntro?`
      <div class="eintro-elder">
        <div class="eintro-elder-name">🌲 THE ELDER SPEAKS:</div>
        ${e.elderLines.map(i=>`<div class="eintro-elder-text">${i}</div>`).join("<br>")}
      </div>
    `:"";this._set(`
      <div class="w98" id="screen-episodeintro">
        <div class="w98-tb">
          <span class="w98-tbtit">🗂️ ${e.title} — ${e.name}</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="w98-body">
          <div class="eintro-body">
            <div class="eintro-ep">${e.title} · ${e.source}</div>
            <div class="eintro-title">${e.name}</div>
            <div class="eintro-text">${e.intro}</div>
            ${s}
            <div class="eintro-instruction">${e.instruction.replace(/\n/g,"<br>")}</div>
          </div>
        </div>
        <div class="w98-foot" style="background:#000070;border-top:1px solid #000040;">
          <button class="w98-btn def" id="btn-play" style="background:#000080;color:#fff;border-color:#8888ff #000020 #000020 #8888ff;">▶ BEGIN EPISODE</button>
        </div>
      </div>
    `),document.getElementById("btn-play").onclick=t}showRatingSheet(e){const t=w.map(s=>`
      <div class="rating-row">
        <div class="rating-lbl${s.sensitive?" sensitive":""}">${s.label}${s.sensitive?" ⚠":""}</div>
        <input class="rating-input" type="range" min="0" max="${s.max}" value="${s.def}"
          id="rf-${s.key}" oninput="document.getElementById('rv-${s.key}').textContent=this.value">
        <div class="rating-val" id="rv-${s.key}">${s.def}</div>
      </div>
    `).join("");this._set(`
      <div class="w98" id="screen-rating">
        <div class="w98-tb">
          <span class="w98-tbtit">📋 IHF Daily Rating Sheet</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="w98-body">
          <div class="rating-body">
            <div class="rating-h">IHF DAILY RATING SHEET · Self-Assessment</div>
            ${t}
            <div class="rating-note">
              Rate each area 0–10 (or exact value for Gratitude).<br>
              ⚠ <strong>Homosexual Arousal</strong>: consistent 0 scores are flagged as incongruent with session data.
            </div>
          </div>
        </div>
        <div class="w98-foot">
          <button class="w98-btn def" id="btn-rating">SUBMIT SHEET →</button>
        </div>
      </div>
    `),document.getElementById("btn-rating").onclick=()=>{const s={};if(w.forEach(i=>{s[i.key]=Number(document.getElementById("rf-"+i.key).value)}),s.arousal===0){const i=document.createElement("div");i.style.cssText="color:#cc0000;font-size:8px;text-align:center;padding:4px;font-family:monospace;",i.textContent="⚠ AROUSAL SCORE INCONSISTENT WITH SESSION DATA. FLAGGED.",document.querySelector(".rating-body").appendChild(i),setTimeout(()=>e(s),1200);return}e(s)}}showDiagnosis(e,t,s,i){const a=e.diagnosis,n=a.rows.map(([l,r])=>{let h=r;r==="—"&&l==="STRIKES LANDED"&&(h=t.strikes??"—"),r==="—"&&l==="HEALING PEAK"&&(h=t.peakHeal!=null?Math.round(t.peakHeal)+"%":"—"),r==="—"&&l==="CARDS GRADED"&&(h=(t.graded??0)+" / 4");const E=["UNRESOLVED","CONFIRMED","ACTIVE","OPEN","ENTANGLED","FLAGGED","INCOMPLETE","PENDING"].some(p=>String(h).includes(p))?"":" ok";return`<div class="diag-row"><span class="diag-key">${l}</span><span class="diag-val${E}">${h}</span></div>`}).join(""),o=s&&s.arousal>=7?`<div style="margin-top:6px;font-size:8px;color:#cc0000;font-family:monospace;">NOTE: Homosexual Arousal self-score ${s.arousal}/10 has been added to your permanent file.</div>`:"";this._set(`
      <div class="w98" id="screen-diagnosis">
        <div class="w98-tb">
          <span class="w98-tbtit">📄 ${e.title} — Assessment Result</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="w98-body">
          <div class="diag-body">
            <div style="text-align:center"><div class="diag-stamp">${a.stamp}</div></div>
            ${n}
            ${o}
            <div class="diag-rec">${a.rec}</div>
            <div class="diag-note">${a.note}</div>
          </div>
        </div>
        <div class="w98-foot">
          <button class="w98-btn def" id="btn-diag">CONTINUE SESSION →</button>
        </div>
      </div>
    `),document.getElementById("btn-diag").onclick=i}showCards(e,t){const s=A,i=(e==null?void 0:e.arousal)??5,a=s.cards.map((r,h)=>`
      <div class="card" id="card-${h}">
        <div class="card-img">
          <div class="card-team">${r.team}</div>
          <div class="card-figure">${r.emoji}</div>
        </div>
        <div class="card-name-bar">${r.name}</div>
        <div class="card-stats">
          ${Object.entries(r.stats).map(([E,p])=>`<div class="card-stat-row"><span>${E}</span><span>${p}</span></div>`).join("")}
        </div>
      </div>
    `).join("");this._set(`
      <div class="w98" id="screen-cards">
        <div class="w98-tb">
          <span class="w98-tbtit">📋 ${s.title} — ${s.name} · ${s.source}</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="w98-body">
          <div class="cards-body">
            <div class="cards-h">IHF MASCULINE ADEQUACY ASSESSMENT — RATE EACH SUBJECT</div>
            <div style="font-size:8px;color:#888;text-align:center;margin-bottom:10px;font-family:monospace;">
              Note: Your Homosexual Arousal score (${i}/10) has been factored into this assessment.
            </div>
            <div class="cards-grid">${a}</div>
            <div class="grade-bar">
              <div class="grade-label">MASCULINE ADEQUACY GRADE</div>
              <div class="grade-scale">
                <button class="grade-btn" data-grade="low">LOW (1–3)</button>
                <button class="grade-btn" data-grade="mid">MID (4–6)</button>
                <button class="grade-btn" data-grade="high">HIGH (7–10)</button>
              </div>
              <div class="grade-result" id="grade-result"></div>
              <div class="cards-progress" id="cards-progress">SELECT A CARD, THEN GRADE IT</div>
            </div>
          </div>
        </div>
        <div class="w98-foot">
          <button class="w98-btn" id="btn-cards-done" disabled style="opacity:.5;">SUBMIT ASSESSMENT</button>
        </div>
      </div>
    `);let n=null,o=0;const l=new Set;s.cards.forEach((r,h)=>{document.getElementById("card-"+h).onclick=()=>{document.querySelectorAll(".card").forEach(E=>E.classList.remove("selected")),document.getElementById("card-"+h).classList.add("selected"),n=h,document.getElementById("grade-result").classList.remove("show"),document.getElementById("cards-progress").textContent=`CARD SELECTED: ${s.cards[h].name} — NOW GRADE`}}),document.querySelectorAll(".grade-btn").forEach(r=>{r.onclick=()=>{if(n===null){document.getElementById("cards-progress").textContent="SELECT A CARD FIRST";return}const h=r.dataset.grade,p=s.cards[n].verdicts[h],g=document.getElementById("grade-result");if(g.textContent=p,g.classList.add("show"),!l.has(n)){l.add(n),o++;const m=document.getElementById("card-"+n);m.style.opacity=".6";const y=document.createElement("div");y.style.cssText='position:absolute;top:4px;right:4px;background:#cc0000;color:#fff;font-family:"Press Start 2P",monospace;font-size:5px;padding:2px 3px;',y.textContent="GRADED",m.querySelector(".card-img").appendChild(y)}if(document.getElementById("cards-progress").textContent=`${o} / ${s.cards.length} GRADED`,o>=s.cards.length){const m=document.getElementById("btn-cards-done");m.disabled=!1,m.style.opacity="1",m.classList.add("def")}}}),document.getElementById("btn-cards-done").onclick=()=>{t({graded:o})}}showFinalDiagnosis(e,t){const s=e.results.length,i=s?Math.round(e.results.reduce((n,o)=>n+(o.endHeal||0),0)/s):0,a=e.results.reduce((n,o)=>n+(o.strikes||0),0);this._set(`
      <div class="w98" id="screen-final">
        <div class="w98-tb">
          <span class="w98-tbtit">📄 session_complete.txt — IHF Assessment</span>
          <span class="w98-tbb">✕</span>
        </div>
        <div class="w98-body">
          <div class="final-body">
            <div class="final-title">IHF THERAPEUTIC ASSESSMENT<br>COMPLETE</div>
            <div class="final-stamp">SSAD CONFIRMED</div>
            <div class="final-row"><span>EPISODES COMPLETED</span><span>${s}</span></div>
            <div class="final-row"><span>TOTAL STRIKES</span><span>${a}</span></div>
            <div class="final-row"><span>HEALING AT SESSION END</span><span>${i}%</span></div>
            <div class="final-row"><span>FATHER WOUND STATUS</span><span>UNRESOLVED</span></div>
            <div class="final-row"><span>MASCULINE IDENTITY</span><span>INCOMPLETE</span></div>
            <div class="final-row"><span>ASSESSMENT RESULT</span><span>SSAD CONFIRMED</span></div>
            <br>
            <div style="font-family:'Press Start 2P',monospace;font-size:7px;color:#ff8888;text-align:center;line-height:2;animation:blnk 1.2s step-start infinite;">
              ▶ ADDITIONAL SESSIONS RECOMMENDED ◀
            </div>
            <div class="final-note">
              "The cause of his homosexuality, as identified through the assessment process, was confirmed:<br>
              He was afraid to catch a ball."<br><br>
              — Slade, Chapter 13
            </div>
            <div style="margin-top:12px;font-size:8px;color:#4444aa;font-style:italic;text-align:center;">
              Coming Out Loved™ — Your file has been migrated.<br>
              Healing is for everyone. We are here for you.
            </div>
          </div>
        </div>
        <div class="w98-foot" style="background:#000060;border-top:1px solid #000040;">
          <button class="w98-btn def" id="btn-restart"
            style="background:#000080;color:#fff;border-color:#8888ff #000020 #000020 #8888ff;">
            BEGIN NEW SESSION
          </button>
        </div>
      </div>
    `),document.getElementById("btn-restart").onclick=t}injectHUD(e){const t=document.getElementById("hud");t&&t.remove();const s=document.createElement("div");return s.id="hud",s.innerHTML=`
      <div class="hud-top">
        <div class="hud-name">${e.opponent.name}</div>
        <div class="hud-bar-wrap"><div class="hud-bar wound" id="hud-wound-bar" style="width:100%"></div></div>
        <div class="hud-score" id="hud-score">STRIKES: 0</div>
      </div>
      <div id="hud-episode-lbl">${e.title} — ${e.name}</div>
      <div id="hud-lyric"></div>
      <div id="hud-typing"></div>
      <div id="hud-power">⚡ POWER SHOT READY — RELEASE!</div>
      <div id="hud-cohen-bubble">
        <div class="hud-cb-name">R. COHEN</div>
        <span></span>
      </div>
      <div class="hud-bot">
        <div class="hud-name">YOU (HEALING)</div>
        <div class="hud-bar-wrap"><div class="hud-bar healing" id="hud-heal-bar" style="width:65%"></div></div>
      </div>
    `,document.getElementById("app").appendChild(s),s}hide(){this._clear()}}const c=800,T=560,d={x:80,y:60,w:640,h:440},u=d.y+d.h*.48,f=12,I=92,R=4.5;class N{constructor(e,t,s){this.canvas=e,this.ctx=e.getContext("2d"),this.ep=t,this.onDone=s,this.theme=x[t.court],this.canvas.width=c,this.canvas.height=T,this.reset(),this._bindEvents(),this._raf=null,this._running=!1}reset(){const e=this.ep;this.player={x:c/2,y:d.y+d.h-20,w:I,h:f,score:0,hitAnim:0};const t=Math.round((e.aiLag||180)/(1e3/60));this.ai={x:c/2,y:d.y+10,w:I,h:f,score:0,lag:t},this.ball=this._newBall(!1),this.healing=65,this.wound=100,this.rallies=0,this.strikes=0,this.peakHeal=65,this.typingWord=e.typingWord||null,this.typingCurrent="",this.typingCharged=!1,this.typingKey=null,this.cohenLines=e.cohenLines||[],this.cohenLineIdx=0,this.cohenMsg=null,this.cohenTimeout=null,this.gradingTimer=0,this.gradingShown=!1,this.ghosts=[],e.ghostNPCs&&this._initGhosts(),this.wildRegenTimer=0,this.elderIdx=0,this.elderTimer=0,this.ballLabelIdx=0,this.ended=!1,this.endTimer=0,this._shakeAmt=0,this._shakeDur=0,this._audioCtx=null,this._particles=[],this._ballTrail=[]}_newBall(e=!1){const t=e?-Math.PI/2+(Math.random()-.5)*.8:Math.PI/2+(Math.random()-.5)*.8,s=R*(1+this.rallies*.028),i=this._nextLabel();return{x:c/2,y:u+(e?40:-40),vx:Math.cos(t)*s,vy:Math.sin(t)*s,label:i,power:!1,shadow:4,hitStop:0,squash:0}}_nextLabel(){const e=this.ep.balls;if(this.ep.ballSequence){const t=e[Math.min(this.ballLabelIdx,e.length-1)];return this.ballLabelIdx=Math.min(this.ballLabelIdx+1,e.length-1),t}return e[Math.floor(Math.random()*e.length)]}_initGhosts(){const e=c/2,t=T/2,s=130,i=["GRANDFATHER","THE WAR","ABORTED SIBLING","FIRST WIFE","THE UNCLE"],a=this.ep.ghostLines||[];for(let n=0;n<5;n++){const o=n/5*Math.PI*2;this.ghosts.push({x:e+Math.cos(o)*s,y:t+Math.sin(o)*s*.5,alpha:.45+Math.random()*.3,label:i[n],line:a[n]||null,pulse:Math.random()*Math.PI*2,speaking:!1,active:!1})}}_bindEvents(){this._onMouseMove=e=>{const t=this.canvas.getBoundingClientRect(),s=c/t.width,i=(e.clientX-t.left)*s;this.player.x=Math.max(d.x+this.player.w/2,Math.min(d.x+d.w-this.player.w/2,i))},this._onKeyDown=e=>{e.key==="ArrowLeft"&&(this._moveDir=-1),e.key==="ArrowRight"&&(this._moveDir=1),this.typingWord&&this._handleTyping(e.key)},this._onKeyUp=e=>{(e.key==="ArrowLeft"||e.key==="ArrowRight")&&(this._moveDir=0)},this._moveDir=0,document.addEventListener("mousemove",this._onMouseMove),document.addEventListener("keydown",this._onKeyDown),document.addEventListener("keyup",this._onKeyUp)}_unbindEvents(){document.removeEventListener("mousemove",this._onMouseMove),document.removeEventListener("keydown",this._onKeyDown),document.removeEventListener("keyup",this._onKeyUp)}_handleTyping(e){const t=this.typingWord;if(!e||e.length!==1)return;const s=t[this.typingCurrent.length];e.toUpperCase()===s?(this.typingCurrent+=e.toUpperCase(),this._updateTypingHUD(),this.typingCurrent===t&&(this.typingCharged=!0,this.typingCurrent="",this._updateTypingHUD(!0),this._showPowerHUD())):(this.typingCurrent="",this._updateTypingHUD())}_updateTypingHUD(e=!1){const t=document.getElementById("hud-typing");t&&(e?(t.textContent="⚡ POWER SHOT READY",t.classList.add("show")):this.typingCurrent.length>0?(t.textContent=this.typingCurrent+"_",t.classList.add("show")):t.textContent="TYPE: "+this.typingWord)}_showPowerHUD(){const e=document.getElementById("hud-power");e&&(e.classList.add("show"),clearTimeout(this._powerT),this._powerT=setTimeout(()=>e.classList.remove("show"),2e3))}start(){this._running=!0,this.canvas.style.display="block";const e=document.getElementById("hud");if(e&&e.classList.add("show"),this.typingWord){const t=document.getElementById("hud-typing");t&&(t.textContent="TYPE: "+this.typingWord,t.classList.add("show"))}this._updateHUD(),this._tick(),this.cohenLines.length&&(this.cohenTimeout=setTimeout(()=>{this._showCohenBubble(this.cohenLines[0][1])},1800))}stop(){this._running=!1,cancelAnimationFrame(this._raf),clearTimeout(this.cohenTimeout),clearTimeout(this._powerT),this._unbindEvents(),this.canvas.style.display="none";const e=document.getElementById("hud");e&&e.classList.remove("show");const t=document.getElementById("hud-typing");t&&t.classList.remove("show");const s=document.getElementById("hud-power");s&&s.classList.remove("show")}_tick(){this._running&&(this._update(),this._draw(),this._raf=requestAnimationFrame(()=>this._tick()))}_update(){if(this.ended){this.endTimer--,this.endTimer<=0&&this._finish();return}if(this._moveDir!==0&&(this.player.x=Math.max(d.x+this.player.w/2,Math.min(d.x+d.w-this.player.w/2,this.player.x+this._moveDir*7))),this.player.hitAnim>0&&this.player.hitAnim--,this.ball.squash>0&&this.ball.squash--,this.ai.lag>0)this.ai.lag--;else{const e=this.ep.aiSpeed*70*(1+this.rallies*.018),t=this.ball.x-this.ai.x;this.ai.x+=Math.sign(t)*Math.min(Math.abs(t),e),this.ai.x=Math.max(d.x+this.ai.w/2,Math.min(d.x+d.w-this.ai.w/2,this.ai.x))}for(let e=this._particles.length-1;e>=0;e--){const t=this._particles[e];t.x+=t.vx,t.y+=t.vy,t.vx*=.88,t.vy*=.88,t.life--,t.life<=0&&this._particles.splice(e,1)}if((this.ball.vx!==0||this.ball.vy!==0)&&(this._ballTrail.push({x:this.ball.x,y:this.ball.y}),this._ballTrail.length>7&&this._ballTrail.shift()),this.ball.hitStop>0?this.ball.hitStop--:(this.ball.prevY=this.ball.y,this.ball.x+=this.ball.vx,this.ball.y+=this.ball.vy,this.ball.x<d.x+12&&(this.ball.x=d.x+12,this.ball.vx*=-1),this.ball.x>d.x+d.w-12&&(this.ball.x=d.x+d.w-12,this.ball.vx*=-1)),this.ball.hitStop<=0&&this._hitPaddle(this.ball,this.player,"bottom")){this._bounceOffPaddle(this.ball,this.player),this.strikes++,this.healing=Math.min(100,this.healing+4.5),this.ai.lag=Math.round((this.ep.aiLag||180)/(1e3/60));const e=this.typingCharged;if(e){this.ball.vx*=1.5,this.ball.vy*=1.6,this.ball.power=!0,this.typingCharged=!1;const t=document.getElementById("hud-power");t&&t.classList.remove("show");const s=this.ep.powerShotMessage||"⚡ POWER SHOT!";this._spawnPopup(s,"#ff8800"),this._flashScreen("rgba(255,120,0,.25)")}this.ball.hitStop=e?7:4,this.ball.squash=e?9:6,this.player.hitAnim=e?14:9,this._spawnParticles(this.ball.x,this.player.y-f/2,e),this._checkCohenLine(),this._onPlayerHit(e),this.rallies++}if(this.ball.hitStop<=0&&this._hitPaddle(this.ball,this.ai,"top")&&(this._bounceOffPaddle(this.ball,this.ai),this.ball.power=!1,this._playHit(!1),this.ep.id==="catch")){const e=["GOOD CATCH","AGAIN","THROW IT BACK","CONNECT","NICE ONE"];this._spawnPopup(e[this.rallies%e.length],"#a8d860",this.ai.x,this.ai.y+18)}if(this.ep.ghostNPCs&&this._updateGhosts(),this.ep.wildManRegens&&(this.wildRegenTimer++,this.wildRegenTimer%240===0&&(this.wound=Math.min(100,this.wound+12),this._updateHUD(),this._spawnPopup("⚡ THE WILD MAN REGENERATES","#80c080",this.ai.x,this.ai.y+30),this._flashHUD("hud-wound-bar","#80ff80"))),this.ep.gradingAxes&&this.rallies>0&&this.rallies%4===0&&!this.gradingShown){this.gradingShown=!0;const e=this.ep.gradingMessages;this._showCohenBubble(e[Math.floor(Math.random()*e.length)]),setTimeout(()=>{this.gradingShown=!1},4e3)}this.ep.elderComments&&(this.elderTimer++,this.elderTimer>300&&this.elderIdx<this.ep.elderComments.length&&(this._showCohenBubble(this.ep.elderComments[this.elderIdx]),this.elderIdx++,this.elderTimer=0)),this.ball.y>d.y+d.h+20&&this._onPointLost(),this.ball.y<d.y-20&&this._onPointWon(),this.peakHeal=Math.max(this.peakHeal,this.healing),this.healing=Math.max(0,this.healing-.018),this._updateHUD(),(this.healing<=0||this.rallies>=this.ep.maxRallies*4)&&this._triggerEnd()}_onPlayerHit(e=!1){if(!e){const t=this.ep.hitMessages;t&&t.length>0?this._spawnPopup(t[this.strikes%t.length],"#88ccff"):this._spawnPopup("+4%","#4488ff")}this._playHit(e),e?(this._shakeAmt=10,this._shakeDur=18):this.ep.id==="dad"?(this._shakeAmt=6,this._shakeDur=12):(this._shakeAmt=2,this._shakeDur=5)}_onPointLost(){this.healing=Math.max(0,this.healing-12),this._spawnPopup("MISSED","#cc4444"),this._playMiss(),this._resetBall(!0),this.healing<=0&&this._triggerEnd()}_onPointWon(){this.wound=Math.max(0,this.wound-8),this.ep.wildManRegens||(this.wound=Math.max(20,this.wound)),this._spawnPopup("✓","#44cc44"),this._resetBall(!1)}_resetBall(e){this._ballTrail=[],setTimeout(()=>{this._running&&(this.ball=this._newBall(e))},800),this.ball.vx=0,this.ball.vy=0,this.ball.x=c/2,this.ball.y=u}_triggerEnd(){this.ended||(this.ended=!0,this.endTimer=80,this._showCohenBubble("Some wounds run deep. That's okay. The shop is always open."))}_finish(){this.stop(),this.onDone({strikes:this.strikes,peakHeal:this.peakHeal,endHeal:this.healing,wound:this.wound})}_hitPaddle(e,t,s){const i=e.x,a=e.y,n=e.prevY??a,o=t.x-t.w/2,l=t.w,r=t.y;return i>o-6&&i<o+l+6?s==="bottom"?e.vy>0&&n<=r+f&&a>=r-f:s==="top"?e.vy<0&&n>=r-f&&a<=r+f:!1:!1}_bounceOffPaddle(e,t){const s=(e.x-t.x)/(t.w/2),i=Math.hypot(e.vx,e.vy)*1.04,a=s*(Math.PI/3.5),n=e.vy>0?-1:1;e.vx=Math.sin(a)*i,e.vy=n*Math.cos(a)*i}_updateGhosts(){const e=this.ball;for(const t of this.ghosts){t.pulse+=.05;const s=e.x-t.x,i=e.y-t.y,a=Math.hypot(s,i);t.active=a<55,t.alpha=t.active?.7+Math.sin(t.pulse*3)*.25:.3+Math.sin(t.pulse)*.15,a<45&&(e.vx+=s*.014,e.vy+=i*.014,!t.speaking&&t.line&&(this._showCohenBubble(t.line),t.speaking=!0,setTimeout(()=>{t.speaking=!1},4500)))}}_checkCohenLine(){for(const[e,t]of this.cohenLines)if(this.strikes===e){this._showCohenBubble(t);break}}_showCohenBubble(e){const t=document.getElementById("hud-cohen-bubble");t&&(t.querySelector("span").textContent=e,t.classList.add("show"),clearTimeout(this._cohenT),this._cohenT=setTimeout(()=>t.classList.remove("show"),5e3))}_spawnPopup(e,t,s,i){const a=document.createElement("div");a.className="hit-popup",a.textContent=e,a.style.color=t;const n=this.canvas.getBoundingClientRect(),o=n.width/c,l=n.height/T,r=s!==void 0?s:this.ball.x,h=i!==void 0?i:this.ball.y;a.style.left=n.left+r*o+"px",a.style.top=n.top+h*l+"px",a.style.fontSize="10px",a.style.fontFamily="'Press Start 2P', monospace",a.style.textShadow="1px 1px 0 #000",document.body.appendChild(a),setTimeout(()=>a.remove(),900)}_spawnParticles(e,t,s){const i=s?12:7,a=this.ep.id==="dad"?["#ff3300","#ff6600","#ff8800","#ffcc22","#ffff44"]:this.ep.id==="constellation"?["#8888ff","#aaaaff","#ccccff","#ffffff","#ddddff"]:this.ep.id==="ironjohn"?["#226622","#44aa44","#80ff80","#ccffcc","#ffffff"]:["#44aaff","#88ccff","#aaddff","#ffffff"];for(let n=0;n<i;n++){const o=Math.random()*Math.PI*2,l=s?3.5+Math.random()*6:1.5+Math.random()*3.5;this._particles.push({x:e,y:t,vx:Math.cos(o)*l,vy:Math.sin(o)*l-(s?1.5:.5),life:s?26:17,maxLife:s?26:17,r:s?2.5+Math.random()*4:1.5+Math.random()*2.5,color:a[Math.floor(Math.random()*a.length)]})}}_flashScreen(e){const t=document.createElement("div");t.style.cssText=`position:fixed;inset:0;background:${e};pointer-events:none;z-index:999;animation:scrflash .35s ease-out forwards;`,document.body.appendChild(t),setTimeout(()=>t.remove(),400)}_flashHUD(e,t){const s=document.getElementById(e);if(!s)return;const i=s.style.boxShadow;s.style.transition="box-shadow 0.05s",s.style.boxShadow=`0 0 14px 5px ${t}`,setTimeout(()=>{s.style.transition="box-shadow 0.7s ease",s.style.boxShadow=i||""},80)}_updateHUD(){const e=document.getElementById("hud-heal-bar"),t=document.getElementById("hud-wound-bar"),s=document.getElementById("hud-score");e&&(e.style.width=this.healing+"%"),t&&(t.style.width=this.wound+"%"),s&&(s.textContent="STRIKES: "+this.strikes)}_initAudio(){if(!this._audioCtx)try{this._audioCtx=new(window.AudioContext||window.webkitAudioContext)}catch{}}_playHit(e=!1){if(this._initAudio(),!!this._audioCtx)try{const t=this._audioCtx,s=t.createOscillator(),i=t.createGain();s.connect(i),i.connect(t.destination),e?(s.type="sawtooth",s.frequency.setValueAtTime(160,t.currentTime),s.frequency.exponentialRampToValueAtTime(55,t.currentTime+.22),i.gain.setValueAtTime(.35,t.currentTime),i.gain.exponentialRampToValueAtTime(.001,t.currentTime+.28),s.start(t.currentTime),s.stop(t.currentTime+.28)):(s.type="triangle",s.frequency.setValueAtTime(260,t.currentTime),s.frequency.exponentialRampToValueAtTime(120,t.currentTime+.1),i.gain.setValueAtTime(.22,t.currentTime),i.gain.exponentialRampToValueAtTime(.001,t.currentTime+.14),s.start(t.currentTime),s.stop(t.currentTime+.14))}catch{}}_playMiss(){if(this._initAudio(),!!this._audioCtx)try{const e=this._audioCtx,t=e.createOscillator(),s=e.createGain();t.connect(s),s.connect(e.destination),t.type="sine",t.frequency.setValueAtTime(180,e.currentTime),t.frequency.exponentialRampToValueAtTime(80,e.currentTime+.3),s.gain.setValueAtTime(.18,e.currentTime),s.gain.exponentialRampToValueAtTime(.001,e.currentTime+.35),t.start(e.currentTime),t.stop(e.currentTime+.35)}catch{}}_draw(){const e=this.ctx;e.save(),e.clearRect(0,0,c,T),this._shakeDur>0&&(e.translate((Math.random()-.5)*this._shakeAmt,(Math.random()-.5)*this._shakeAmt),this._shakeDur--,this._shakeAmt*=.72),this._drawCourt(),this.ep.ghostNPCs&&this._drawGhosts(),this._drawPaddle(this.player,!1),this._drawPaddle(this.ai,!0),this._drawBallTrail(),this._drawParticles(),this.ball.vy!==0||this.ball.vx!==0?this._drawBall():this._drawServeIndicator(),e.restore()}_drawCourt(){const e=this.ctx,t=this.theme,{x:s,y:i,w:a,h:n}=d;e.fillStyle=t.bg,e.fillRect(0,0,c,T),e.fillStyle=t.fill,e.fillRect(s,i,a,n),e.strokeStyle=t.line,e.lineWidth=1.5,e.strokeRect(s,i,a,n),e.strokeStyle=t.net,e.lineWidth=3,e.beginPath(),e.moveTo(s,u),e.lineTo(s+a,u),e.stroke(),e.fillStyle=t.netPosts,e.fillRect(s-6,u-5,7,10),e.fillRect(s+a,u-5,7,10),e.strokeStyle=t.line,e.lineWidth=1;const o=s+a/2;e.beginPath(),e.moveTo(o,u),e.lineTo(o,u+n*.27),e.moveTo(o,u),e.lineTo(o,u-n*.27),e.stroke(),e.beginPath(),e.moveTo(s,u+n*.27),e.lineTo(s+a,u+n*.27),e.moveTo(s,u-n*.27),e.lineTo(s+a,u-n*.27),e.stroke(),this.ep.ghostNPCs&&(e.strokeStyle="rgba(80,80,200,.2)",e.lineWidth=1,e.beginPath(),e.ellipse(c/2,T/2,130,75,0,0,Math.PI*2),e.stroke()),e.fillStyle="rgba(255,255,255,.18)",e.font="6px 'Press Start 2P', monospace",e.textAlign="center",e.fillText(t.label,c/2,i+n-6),e.textAlign="left"}_drawGhosts(){const e=this.ctx;if(this.ghosts.length>1){e.save();const t=Date.now()*7e-4;e.setLineDash([3,7]);for(let s=0;s<this.ghosts.length;s++){const i=this.ghosts[s],a=this.ghosts[(s+1)%this.ghosts.length],n=.04+Math.abs(Math.sin(t+s*1.3))*.06,o=i.active||a.active;e.strokeStyle=o?`rgba(160,160,255,${n*2.5})`:`rgba(80,80,180,${n})`,e.lineWidth=o?1.2:.6,e.beginPath(),e.moveTo(i.x,i.y),e.lineTo(a.x,a.y),e.stroke()}e.setLineDash([]),e.restore()}for(const t of this.ghosts){e.save(),e.globalAlpha=t.alpha;const s=t.active?"#ddddff":"#8888cc";e.fillStyle=s,e.font=t.active?"6px 'Press Start 2P', monospace":"5px 'Press Start 2P', monospace",e.textAlign="center",e.fillText(t.label,t.x,t.y-22),e.strokeStyle=s,e.lineWidth=t.active?1.5:1,e.beginPath(),e.arc(t.x,t.y-12,6,0,Math.PI*2),e.stroke(),e.beginPath(),e.moveTo(t.x,t.y-6),e.lineTo(t.x,t.y+8),e.moveTo(t.x-8,t.y-2),e.lineTo(t.x+8,t.y-2),e.moveTo(t.x,t.y+8),e.lineTo(t.x-5,t.y+16),e.moveTo(t.x,t.y+8),e.lineTo(t.x+5,t.y+16),e.stroke(),t.active&&(e.globalAlpha=t.alpha*.4,e.beginPath(),e.arc(t.x,t.y,22,0,Math.PI*2),e.strokeStyle="#aaaaff",e.lineWidth=2,e.stroke()),e.restore()}}_drawPaddle(e,t){const s=this.ctx,i=this.ep,a=!t&&e.hitAnim>0?e.hitAnim/14*22:0,n=e.w+a,o=e.x-n/2,l=e.y-e.h/2;if(t){const r=i.opponent.color;s.fillStyle=r,s.fillRect(e.x-e.w/2,l,e.w,e.h),s.fillStyle=r,s.font="6px 'Press Start 2P', monospace",s.textAlign="center",s.fillText(i.opponent.name,e.x,l-6),s.textAlign="left"}else{i.id==="dad"&&e.hitAnim>0&&(s.save(),s.shadowColor="#ff6600",s.shadowBlur=8+e.hitAnim*.7),s.fillStyle=e.hitAnim>0?i.id==="dad"?"#ffbb55":"#ffffff":"#e8e0d0",s.fillRect(o,l,n,e.h),s.strokeStyle="rgba(100,80,40,.4)",s.lineWidth=1;const r=6;for(let h=0;h<r;h++){const E=o+4+h*(n-8)/(r-1);s.beginPath(),s.moveTo(E,l),s.lineTo(E,l+e.h),s.stroke()}i.id==="dad"&&e.hitAnim>0&&s.restore()}}_drawBallTrail(){const e=this._ballTrail;if(e.length<2)return;const t=this.ctx,s=this.ball.power;for(let i=0;i<e.length;i++){const a=(i+1)/e.length,n=a*a*.35,o=3+a*5,l=s?`rgba(255,140,0,${n})`:`rgba(255,255,120,${n})`;t.save(),t.fillStyle=l,t.beginPath(),t.arc(e[i].x,e[i].y,o,0,Math.PI*2),t.fill(),t.restore()}}_drawParticles(){const e=this.ctx;for(const t of this._particles){const s=t.life/t.maxLife;e.save(),e.globalAlpha=s,e.fillStyle=t.color,e.beginPath(),e.arc(t.x,t.y,t.r,0,Math.PI*2),e.fill(),e.restore()}}_drawServeIndicator(){const e=this.ctx,t=.55+.4*Math.sin(Date.now()*.007);if(e.save(),e.textAlign="center",this.ep.id==="dad")e.globalAlpha=t,e.font="9px 'Press Start 2P', monospace",e.fillStyle="#ff8844",e.fillText("HOLD IT ABOVE YOUR HEAD",c/2,d.y+26),e.globalAlpha=t*.8,e.font="7px 'Press Start 2P', monospace",e.fillStyle="#ffaa66",e.fillText("TAKE A BREATH · SEE HIM THERE",c/2,d.y+46),e.globalAlpha=t*.5,e.fillStyle="#ffff88",e.fillText("MOVE MOUSE / ARROW KEYS",c/2,u+70);else if(this.ep.id==="catch"){e.globalAlpha=t,e.font="9px 'Press Start 2P', monospace",e.fillStyle="#a8d860",e.fillText("▼ PETE IS READY ▼",c/2,d.y+28),e.globalAlpha=t*.7,e.font="7px 'Press Start 2P', monospace",e.fillStyle="#ccff88";const s=this.rallies>0?`THROW ${this.rallies} OF SEVERAL HUNDRED`:"THROW IT BACK · SEVERAL HUNDRED TIMES";e.fillText(s,c/2,u+70)}else this.ep.id==="constellation"?(e.globalAlpha=t,e.font="9px 'Press Start 2P', monospace",e.fillStyle="#aaaaff",e.fillText("▼ THE ENERGY IS MOVING ▼",c/2,d.y+28),e.globalAlpha=t*.65,e.font="7px 'Press Start 2P', monospace",e.fillStyle="#ccccff",e.fillText("ROUTE IT THROUGH THE FAMILY",c/2,u+70)):this.ep.id==="ironjohn"?(e.globalAlpha=t,e.font="9px 'Press Start 2P', monospace",e.fillStyle="#80ff80",e.fillText("▼ THE WILD MAN WAITS ▼",c/2,d.y+28),e.globalAlpha=t*.65,e.font="7px 'Press Start 2P', monospace",e.fillStyle="#ccffcc",e.fillText("DESCEND · MOVE MOUSE / ARROW KEYS",c/2,u+70)):(e.globalAlpha=t,e.font="11px 'Press Start 2P', monospace",e.fillStyle="#ff6644",e.fillText("▼ INCOMING ▼",c/2,d.y+28),e.globalAlpha=t*.75,e.font="7px 'Press Start 2P', monospace",e.fillStyle="#ffff88",e.fillText("MOVE MOUSE / ARROW KEYS",c/2,u+70));e.restore()}_pillPath(e,t,s,i,a,n){const o=t-i/2,l=s-a/2;n=Math.min(n,i/2,a/2),e.beginPath(),e.moveTo(o+n,l),e.lineTo(o+i-n,l),e.quadraticCurveTo(o+i,l,o+i,l+n),e.lineTo(o+i,l+a-n),e.quadraticCurveTo(o+i,l+a,o+i-n,l+a),e.lineTo(o+n,l+a),e.quadraticCurveTo(o,l+a,o,l+a-n),e.lineTo(o,l+n),e.quadraticCurveTo(o,l,o+n,l),e.closePath()}_drawBall(){const e=this.ctx,t=this.ball,s=t.x,i=t.y,n=1.05+Math.max(0,Math.min(1,(i-d.y)/d.h))*.55;e.save(),e.font=`bold ${Math.round(10*n)}px 'Press Start 2P', monospace`;let l=e.measureText(t.label).width+18*n,r=22*n;const h=5*n;if(t.squash>0){const g=t.squash/9;l=l*(1+g*.4),r=r*(1-g*.3)}e.fillStyle="rgba(0,0,0,.45)",e.beginPath(),e.ellipse(s+3,i+9*n,l/2.1,r/3.2,0,0,Math.PI*2),e.fill();const E=t.power?"#ff8800":"#ffff44";e.fillStyle=E,this._pillPath(e,s,i,l,r,h),e.fill(),t.power&&(e.save(),e.shadowColor="#ff8800",e.shadowBlur=14,e.strokeStyle="#ffaa44",e.lineWidth=2,this._pillPath(e,s,i,l+6,r+6,h+3),e.stroke(),e.restore()),e.strokeStyle=t.power?"#cc5500":"#888800",e.lineWidth=1.5,this._pillPath(e,s,i,l,r,h),e.stroke();let p=t.label;this.ep.id==="catch"&&(t.vx!==0||t.vy!==0)&&(p=t.vy<0?"THROW":"CATCH"),e.fillStyle="#111100",e.textAlign="center",e.textBaseline="middle",e.fillText(p,s,i),e.restore()}}class C{constructor(){this.canvas=document.getElementById("gameCanvas"),this.uiEl=document.getElementById("ui"),this.screens=new O(this.uiEl),this.episodeIdx=0,this.sladeIdx=0,this.ratingData={},this.session={results:[]},this.tennis=null}start(){this.screens.showTitle(()=>this._afterTitle())}_afterTitle(){this.screens.showSladeDouble(v[0],v[1],()=>this._showRating())}_showSlade(e,t){const s=v[e];if(!s){t();return}this.screens.showSlade(s,t)}_showRating(){this.screens.showRatingSheet(e=>{this.ratingData=e,this._startCurrentEpisode()})}_startCurrentEpisode(){const e=this.episodeIdx;if(e<b.length){const t=b[e];this.screens.showEpisodeIntro(t,()=>{this._playTennis(t)})}else this.screens.showEpisodeIntro({...A,instruction:"SELECT A CARD · GRADE IT · ALL 4 CARDS REQUIRED"},()=>this._playCards())}_playTennis(e){this.screens.injectHUD(e),this.screens.hide(),this.tennis=new N(this.canvas,e,t=>{this.session.results.push(t),this._showDiagnosis(e,t)}),this.tennis.start()}_playCards(){this.screens.showCards(this.ratingData,e=>{this.session.results.push(e),this._showDiagnosis(A,e)})}_showDiagnosis(e,t){this.episodeIdx++,this.screens.showDiagnosis(e,t,this.ratingData,()=>{this._afterDiagnosis()})}_afterDiagnosis(){const e=this.episodeIdx,t=b.length+1;if(e>=t){this._showSlade(4,()=>{this.screens.showFinalDiagnosis(this.session,()=>this._restart())});return}const i={1:2,2:3}[e];i!==void 0?this._showSlade(i,()=>this._showRating()):this._showRating()}_restart(){this.episodeIdx=0,this.sladeIdx=0,this.ratingData={},this.session={results:[]},this.tennis=null;const e=document.getElementById("hud");e&&e.remove(),this.start()}}document.addEventListener("DOMContentLoaded",()=>{new C().start()});
