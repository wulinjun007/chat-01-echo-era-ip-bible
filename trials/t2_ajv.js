// T2：用 JSON Schema（ajv）校验角色卡字段格式
const Ajv=require("ajv"); const D=require("../data/seed.js"), C=require("../lib/core.js");
const schema={type:"object",required:["id","name","faction","born","ability","arc"],properties:{
 id:{type:"string",pattern:"^C\\d{2}$"}, name:{type:"string",minLength:1}, faction:{type:"string",minLength:1},
 born:{type:"string",pattern:"^-?\\d+\\.\\d{2}$"}, died:{type:"string",pattern:"^(-?\\d+\\.\\d{2})?$"},
 ability:{enum:["织忆","共鸣","剥离","鉴晶","回响","无"]}, arc:{type:"string",minLength:10}}};
const ajv=new Ajv({allErrors:true}); const v=ajv.compile(schema);
const W=C.parse(D); const good=Object.values(W.characters).filter(c=>v(c)).length;
const bad={id:"C1",name:"测试",faction:"织忆院",born:"三百年",ability:"飞行",arc:"太短"};
const okBad=v(bad); const errs=(v.errors||[]).map(e=>e.instancePath+" "+e.message);
const res={ ok: good===20 && !okBad && errs.length===4, valid_of_20:good, bad_record_errors:errs };
require("fs").writeFileSync(__dirname+"/t2_result.json",JSON.stringify(res,null,1)); console.log(JSON.stringify(res));
