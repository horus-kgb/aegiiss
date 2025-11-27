import{c as u,r as c,j as l,F as C,G as m,a as $}from"./index-CH-qJfUO.js";/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V=u("CircleCheckBig",[["path",{d:"M21.801 10A10 10 0 1 1 17 3.335",key:"yps3ct"}],["path",{d:"m9 11 3 3L22 4",key:"1pflzl"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D=u("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S=u("Pause",[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]]);var d="Progress",p=100,[w]=C(d),[I,E]=w(d),g=c.forwardRef((e,r)=>{const{__scopeProgress:n,value:t=null,max:a,getValueLabel:N=R,...b}=e;(a||a===0)&&!v(a)&&console.error(j(`${a}`,"Progress"));const s=v(a)?a:p;t!==null&&!f(t,s)&&console.error(M(`${t}`,"Progress"));const o=f(t,s)?t:null,k=i(o)?N(o,s):void 0;return l.jsx(I,{scope:n,value:o,max:s,children:l.jsx(m.div,{"aria-valuemax":s,"aria-valuemin":0,"aria-valuenow":i(o)?o:void 0,"aria-valuetext":k,role:"progressbar","data-state":h(o,s),"data-value":o??void 0,"data-max":s,...b,ref:r})})});g.displayName=d;var x="ProgressIndicator",P=c.forwardRef((e,r)=>{const{__scopeProgress:n,...t}=e,a=E(x,n);return l.jsx(m.div,{"data-state":h(a.value,a.max),"data-value":a.value??void 0,"data-max":a.max,...t,ref:r})});P.displayName=x;function R(e,r){return`${Math.round(e/r*100)}%`}function h(e,r){return e==null?"indeterminate":e===r?"complete":"loading"}function i(e){return typeof e=="number"}function v(e){return i(e)&&!isNaN(e)&&e>0}function f(e,r){return i(e)&&!isNaN(e)&&e<=r&&e>=0}function j(e,r){return`Invalid prop \`max\` of value \`${e}\` supplied to \`${r}\`. Only numbers greater than 0 are valid max values. Defaulting to \`${p}\`.`}function M(e,r){return`Invalid prop \`value\` of value \`${e}\` supplied to \`${r}\`. The \`value\` prop must be:
  - a positive number
  - less than the value passed to \`max\` (or ${p} if no \`max\` prop is set)
  - \`null\` or \`undefined\` if the progress is indeterminate.

Defaulting to \`null\`.`}var y=g,_=P;const A=c.forwardRef(({className:e,value:r,...n},t)=>l.jsx(y,{ref:t,className:$("relative h-4 w-full overflow-hidden rounded-full bg-secondary",e),...n,children:l.jsx(_,{className:"h-full w-full flex-1 bg-primary transition-all",style:{transform:`translateX(-${100-(r||0)}%)`}})}));A.displayName=y.displayName;export{D as C,A as P,V as a,S as b};
