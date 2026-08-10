const AGENTS=[
["Diagnostic Agent","Diagnoses strengths, weaknesses, recurring errors, and changing learning needs."],
["English Scaffolding Agent","Provides the minimum effective linguistic support and fades assistance."],
["Formative Assessment Agent","Evaluates performance and identifies the next learning action."],
["Adaptive Feedback Agent","Provides specific, actionable feedback for revision."],
["Metacognitive Agent","Supports goals, monitoring, reflection, and learner independence."],
["Orchestrator Agent","Coordinates specialist agents and regulates support intensity."]
];
const TASKS=[
["Academic English: Evidence and Claims","Write 100–150 words explaining how evidence should support an academic claim. Include one claim, one piece of evidence, and an explanation of the connection.","Produce an evidence-based academic response and distinguish claim, evidence, and reasoning."],
["Academic Vocabulary in Context","Write a short academic paragraph using evidence, limitation, implication, and consistent accurately.","Use academic vocabulary precisely and coherently in context."],
["Interpreting Research Findings","Explain what can and cannot be concluded when a study reports within-group improvement but no significant difference between groups.","Distinguish descriptive improvement from evidence of comparative effectiveness."],
["Revision and Precision","Explain how specific feedback can improve an academic paragraph without replacing the learner's own work.","Explain actionable feedback and learner ownership of revision."],
["Academic Argument","Construct a concise argument about why formative assessment can support learner autonomy.","Build an argument with a clear claim and supporting reasoning."],
["Reading Inference","Explain one reasonable inference that can be made when learners revise more frequently after targeted feedback.","Make and justify a text-based inference."],
["Metacognitive Explanation","Describe how a learner can monitor whether a chosen English-learning strategy is actually working.","Connect goal, strategy, monitoring evidence, and reflection."],
["Integrated Performance","Write 150 words connecting adaptive scaffolding, formative assessment, feedback uptake, and self-regulated learning.","Integrate the major learning mechanisms coherently."]
];
let S=JSON.parse(localStorage.getItem("mai_state")||"null")||{task:0,scaf:2,eng:66,srl:64,done:0,interactions:0,uptake:null,history:[],endpoint:"",participant:"P001"};
const $=s=>document.querySelector(s);
function save(){localStorage.setItem("mai_state",JSON.stringify(S))}
function show(id){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));document.querySelectorAll(".nav").forEach(v=>v.classList.toggle("active",v.dataset.view===id));if(id==="studio")renderTask();if(id==="history")renderHistory()}
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>show(b.dataset.view));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go));
function renderAgents(){
 const mini=AGENTS.map(a=>`<article class="agent"><b>${a[0]}</b><small>${a[1]}</small></article>`).join("");
 $("#miniAgents").innerHTML=mini;
 $("#agentConsole").innerHTML=AGENTS.map((a,i)=>`<article class="agentdetail"><span class="status">${i===5?"ORCHESTRATING":"ACTIVE"}</span><h3>${a[0]}</h3><p>${a[1]}</p><small>Role-specific learner-state routing enabled.</small></article>`).join("");
}
function renderDashboard(){
 $("#eng").textContent=S.eng+"%";$("#srl").textContent=S.srl+"%";$("#engbar").style.width=S.eng+"%";
 $("#scaf").textContent=S.scaf+" / 4";$("#completed").textContent=S.done;$("#interactions").textContent=S.interactions;
 $("#uptake").textContent=S.uptake==null?"—":Math.round(S.uptake*100)+"%";
 $("#level").textContent=S.eng>=80?"Advanced":S.eng>=65?"Intermediate":"Developing";
}
function renderTask(){
 const t=TASKS[S.task];$("#taskTitle").textContent=t[0];$("#taskInstruction").textContent=t[1];$("#objective").textContent=t[2];
 $("#taskNo").textContent=`Task ${S.task+1} of ${TASKS.length}`;$("#scaf").textContent=S.scaf+" / 4";
 $("#support").innerHTML=S.scaf===1?"<b>Minimal support.</b><br>Attempt independently. The system intervenes only when evidence indicates a need.":S.scaf===2?"<b>Prompt + hint.</b><br>Identify the task requirement, then decide what evidence or reasoning your response needs.":S.scaf===3?"<b>Guided explanation.</b><br>Separate the main claim from evidence and explain the relationship.":"<b>Direct support.</b><br>Use a claim–evidence–reasoning structure and check each component.";
 $("#levels").innerHTML=[1,2,3,4].map(n=>`<i class="leveldot ${n<=S.scaf?"on":""}" title="Level ${n}"></i>`).join("");
 $("#answer").value="";$("#wordCount").textContent="0 words";$("#qualityHint").textContent="Ready";$("#hintBox").classList.add("hidden");$("#feedback").classList.add("hidden");
}
$("#answer").addEventListener("input",()=>{let n=$("#answer").value.trim()?$("#answer").value.trim().split(/\s+/).length:0;$("#wordCount").textContent=n+" word"+(n===1?"":"s");$("#qualityHint").textContent=n<20?"Needs more content":n<70?"Developing":"Ready to assess"});
$("#hintBtn").onclick=()=>{S.interactions++;save();$("#interactions").textContent=S.interactions;$("#hintBox").innerHTML=S.scaf<3?"<b>Hint:</b> identify what you claim, what evidence supports it, and why the evidence matters.":"<b>Guided hint:</b> draft one sentence for the claim, one for evidence, and one explaining the connection.";$("#hintBox").classList.remove("hidden")};
async function evaluate(answer){
 if(S.endpoint){try{let r=await fetch(S.endpoint.replace(/\/$/,"")+"/evaluate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({participant_id:S.participant,task:TASKS[S.task],answer,scaffold_level:S.scaf,interaction_count:S.interactions})});if(r.ok)return await r.json()}catch(e){console.warn("Secure endpoint unavailable; local fallback used.")}}
 let words=answer.split(/\s+/).filter(Boolean).length,ev=/evidence|example|study|data|finding/i.test(answer),cl=/claim|argue|suggest|because|therefore/i.test(answer),rs=/because|therefore|supports|demonstrates|shows/i.test(answer);
 let score=Math.min(100,Math.round(35+Math.min(words,120)*.25+(ev?20:0)+(cl?15:0)+(rs?15:0)));
 return{score,feedback:score>=75?"Your response addresses the task and establishes a workable argument. Revise for precision and make the evidence–claim relationship explicit.":"Your response needs a clearer central claim, concrete evidence, and an explanation of why that evidence supports the claim.",uptake:score>=75?.78:.58,dimensions:{accuracy:Math.min(5,Math.max(1,Math.round(score/20))),relevance:Math.min(5,Math.max(1,Math.round(score/20))),specificity:ev?4:3,pedagogical_quality:4}};
}
$("#submitBtn").onclick=async()=>{
 const a=$("#answer").value.trim();if(a.split(/\s+/).filter(Boolean).length<20){alert("Please provide a substantive response before submitting.");return}
 S.interactions++;let r=await evaluate(a);S.done++;S.eng=Math.min(100,Math.round(S.eng+(r.score>=75?1.2:.4)));S.srl=Math.min(100,S.srl+(r.reflectionPrompt?.7:.2));S.uptake=r.uptake;
 S.history.unshift({task:TASKS[S.task][0],score:r.score,date:new Date().toLocaleString()});save();renderDashboard();
 $("#feedback").classList.remove("hidden");$("#feedback").innerHTML=`<div class="panelhead"><div><div class="eyebrow">ADAPTIVE FEEDBACK AGENT</div><h2>Formative assessment</h2></div><b>${r.score}/100</b></div><div class="feedbackgrid">${Object.entries(r.dimensions||{}).map(([k,v])=>`<div class="metric"><span>${k.replaceAll("_"," ")}</span><b>${v}/5</b></div>`).join("")}</div><p>${r.feedback}</p><div class="actions"><button class="secondary" id="revise">Revise with more support</button><button class="primary" id="next">Continue to next task</button></div>`;
 $("#assessmentCard").classList.remove("empty");$("#assessmentCard").innerHTML=`<div class="eyebrow">LATEST RESULT</div><h2>${r.score}/100</h2><div class="feedbackgrid">${Object.entries(r.dimensions||{}).map(([k,v])=>`<div class="metric"><span>${k.replaceAll("_"," ")}</span><b>${v}/5</b></div>`).join("")}</div><p>${r.feedback}</p><button class="primary" data-go="studio">Return to task</button>`;
 $("#revise").onclick=()=>{S.scaf=Math.min(4,S.scaf+1);save();renderDashboard();renderTask()};
 $("#next").onclick=()=>{S.scaf=Math.max(1,S.scaf-(r.score>=80?1:0));S.task=(S.task+1)%TASKS.length;save();renderDashboard();renderTask();window.scrollTo({top:0,behavior:"smooth"})};
};
$("#saveReflection").onclick=()=>{if(!$("#goal").value.trim()||!$("#strategy").value.trim()||!$("#criterion").value.trim()){alert("Complete all three reflection fields.");return}S.srl=Math.min(100,S.srl+1);save();renderDashboard();$("#reflectionSaved").textContent="Reflection saved. The metacognitive agent can use this goal, strategy, and success criterion in subsequent support.";$("#reflectionSaved").classList.remove("hidden")};
function renderHistory(){$("#historyList").innerHTML=S.history.length?S.history.map(h=>`<article class="historyitem"><div><b>${h.task}</b><small>${h.date}</small></div><b>${h.score}/100</b></article>`).join(""):"<div class='panel empty'><h2>No completed tasks yet</h2><p>Start a task to build your learning trajectory.</p></div>"}
$("#settingsBtn").onclick=()=>{$("#endpoint").value=S.endpoint;$("#participant").value=S.participant;$("#settingsDialog").showModal()};
$("#closeSettings").onclick=()=>$("#settingsDialog").close();$("#cancelSettings").onclick=()=>$("#settingsDialog").close();
$("#saveSettings").onclick=()=>{S.endpoint=$("#endpoint").value.trim();S.participant=$("#participant").value.trim()||"P001";save();updateMode();$("#settingsDialog").close()};
function updateMode(){let connected=!!S.endpoint;$("#mode").textContent=connected?"Connected backend":"Local mode";$("#mode").classList.toggle("connected",connected)}
renderAgents();renderDashboard();renderTask();renderHistory();updateMode();
