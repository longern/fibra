(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const Nt=[64,176,40],Ie=[3.2,7,1],ee=10,tt=1024,ii=.07,Ot=.081;function si(c){const t=new Uint16Array(c),[e,i,s]=Nt,r=e*i*s,o=new Uint16Array(r);if(!t.length||t.length%4)throw Error("Invalid pore data");function n(p){const u=[],f=[];for(let x=0;x<t.length;x+=4){for(let y=0;y<3;y++){const m=t[x+y]/3500-[3.5,7,1][y]+Ie[y];u[y]=Math.max(0,Math.floor((m-Ot)*ee)),f[y]=Math.min(Nt[y]-1,Math.floor((m+Ot)*ee))}for(let y=u[2];y<=f[2];y++)for(let m=u[1];m<=f[1];m++)for(let g=u[0];g<=f[0];g++)p(g+e*(m+i*y),x)}}n(p=>o[p]++);const h=new Uint32Array(r);let a=r;for(let p=0;p<r;p++)h[p]=a,a+=o[p];const l=Math.ceil(a/tt),d=new Uint16Array(tt*l*4);for(let p=0;p<r;p++)d[4*p]=h[p]%tt,d[4*p+1]=Math.floor(h[p]/tt),d[4*p+2]=o[p];return n((p,u)=>{const f=4*h[p]++;for(let x=0;x<4;x++)d[f+x]=t[u+x]}),{pixels:d,width:tt,height:l}}const Pe="180",Le=300,pe=1e3,Lt=1001,fe=1002,ni=1006,ri=1008,ai=1009,oi=1023,hi="",Tt=2e3,me=2001;class We{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const s=i[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const D=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Gt=Math.PI/180,xe=180/Math.PI;function re(){const c=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(D[c&255]+D[c>>8&255]+D[c>>16&255]+D[c>>24&255]+"-"+D[t&255]+D[t>>8&255]+"-"+D[t>>16&15|64]+D[t>>24&255]+"-"+D[e&63|128]+D[e>>8&255]+"-"+D[e>>16&255]+D[e>>24&255]+D[i&255]+D[i>>8&255]+D[i>>16&255]+D[i>>24&255]).toLowerCase()}function P(c,t,e){return Math.max(t,Math.min(e,c))}class xt{constructor(t=0,e=0){xt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=P(this.x,t.x,e.x),this.y=P(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=P(this.x,t,e),this.y=P(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(P(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(P(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ut{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,n){let h=i[s+0],a=i[s+1],l=i[s+2],d=i[s+3];const p=r[o+0],u=r[o+1],f=r[o+2],x=r[o+3];if(n===0){t[e+0]=h,t[e+1]=a,t[e+2]=l,t[e+3]=d;return}if(n===1){t[e+0]=p,t[e+1]=u,t[e+2]=f,t[e+3]=x;return}if(d!==x||h!==p||a!==u||l!==f){let y=1-n;const m=h*p+a*u+l*f+d*x,g=m>=0?1:-1,w=1-m*m;if(w>Number.EPSILON){const _=Math.sqrt(w),z=Math.atan2(_,m*g);y=Math.sin(y*z)/_,n=Math.sin(n*z)/_}const M=n*g;if(h=h*y+p*M,a=a*y+u*M,l=l*y+f*M,d=d*y+x*M,y===1-n){const _=1/Math.sqrt(h*h+a*a+l*l+d*d);h*=_,a*=_,l*=_,d*=_}}t[e]=h,t[e+1]=a,t[e+2]=l,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,r,o){const n=i[s],h=i[s+1],a=i[s+2],l=i[s+3],d=r[o],p=r[o+1],u=r[o+2],f=r[o+3];return t[e]=n*f+l*d+h*u-a*p,t[e+1]=h*f+l*p+a*d-n*u,t[e+2]=a*f+l*u+n*p-h*d,t[e+3]=l*f-n*d-h*p-a*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,n=Math.cos,h=Math.sin,a=n(i/2),l=n(s/2),d=n(r/2),p=h(i/2),u=h(s/2),f=h(r/2);switch(o){case"XYZ":this._x=p*l*d+a*u*f,this._y=a*u*d-p*l*f,this._z=a*l*f+p*u*d,this._w=a*l*d-p*u*f;break;case"YXZ":this._x=p*l*d+a*u*f,this._y=a*u*d-p*l*f,this._z=a*l*f-p*u*d,this._w=a*l*d+p*u*f;break;case"ZXY":this._x=p*l*d-a*u*f,this._y=a*u*d+p*l*f,this._z=a*l*f+p*u*d,this._w=a*l*d-p*u*f;break;case"ZYX":this._x=p*l*d-a*u*f,this._y=a*u*d+p*l*f,this._z=a*l*f-p*u*d,this._w=a*l*d+p*u*f;break;case"YZX":this._x=p*l*d+a*u*f,this._y=a*u*d+p*l*f,this._z=a*l*f-p*u*d,this._w=a*l*d-p*u*f;break;case"XZY":this._x=p*l*d-a*u*f,this._y=a*u*d-p*l*f,this._z=a*l*f+p*u*d,this._w=a*l*d+p*u*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],n=e[5],h=e[9],a=e[2],l=e[6],d=e[10],p=i+n+d;if(p>0){const u=.5/Math.sqrt(p+1);this._w=.25/u,this._x=(l-h)*u,this._y=(r-a)*u,this._z=(o-s)*u}else if(i>n&&i>d){const u=2*Math.sqrt(1+i-n-d);this._w=(l-h)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+a)/u}else if(n>d){const u=2*Math.sqrt(1+n-i-d);this._w=(r-a)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(h+l)/u}else{const u=2*Math.sqrt(1+d-i-n);this._w=(o-s)/u,this._x=(r+a)/u,this._y=(h+l)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(P(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,n=e._x,h=e._y,a=e._z,l=e._w;return this._x=i*l+o*n+s*a-r*h,this._y=s*l+o*h+r*n-i*a,this._z=r*l+o*a+i*h-s*n,this._w=o*l-i*n-s*h-r*a,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,o=this._w;let n=o*t._w+i*t._x+s*t._y+r*t._z;if(n<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,n=-n):this.copy(t),n>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const h=1-n*n;if(h<=Number.EPSILON){const u=1-e;return this._w=u*o+e*this._w,this._x=u*i+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}const a=Math.sqrt(h),l=Math.atan2(a,n),d=Math.sin((1-e)*l)/a,p=Math.sin(e*l)/a;return this._w=o*d+this._w*p,this._x=i*d+this._x*p,this._y=s*d+this._y*p,this._z=r*d+this._z*p,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class U{constructor(t=0,e=0,i=0){U.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ye.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ye.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,n=t.z,h=t.w,a=2*(o*s-n*i),l=2*(n*e-r*s),d=2*(r*i-o*e);return this.x=e+h*a+o*d-n*l,this.y=i+h*l+n*a-r*d,this.z=s+h*d+r*l-o*a,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=P(this.x,t.x,e.x),this.y=P(this.y,t.y,e.y),this.z=P(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=P(this.x,t,e),this.y=P(this.y,t,e),this.z=P(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(P(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,n=e.y,h=e.z;return this.x=s*h-r*n,this.y=r*o-i*h,this.z=i*n-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Vt.copy(this).projectOnVector(t),this.sub(Vt)}reflect(t){return this.sub(Vt.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(P(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Vt=new U,ye=new Ut;class Ft{constructor(t,e,i,s,r,o,n,h,a){Ft.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,n,h,a)}set(t,e,i,s,r,o,n,h,a){const l=this.elements;return l[0]=t,l[1]=s,l[2]=n,l[3]=e,l[4]=r,l[5]=h,l[6]=i,l[7]=o,l[8]=a,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],n=i[3],h=i[6],a=i[1],l=i[4],d=i[7],p=i[2],u=i[5],f=i[8],x=s[0],y=s[3],m=s[6],g=s[1],w=s[4],M=s[7],_=s[2],z=s[5],v=s[8];return r[0]=o*x+n*g+h*_,r[3]=o*y+n*w+h*z,r[6]=o*m+n*M+h*v,r[1]=a*x+l*g+d*_,r[4]=a*y+l*w+d*z,r[7]=a*m+l*M+d*v,r[2]=p*x+u*g+f*_,r[5]=p*y+u*w+f*z,r[8]=p*m+u*M+f*v,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],n=t[5],h=t[6],a=t[7],l=t[8];return e*o*l-e*n*a-i*r*l+i*n*h+s*r*a-s*o*h}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],n=t[5],h=t[6],a=t[7],l=t[8],d=l*o-n*a,p=n*h-l*r,u=a*r-o*h,f=e*d+i*p+s*u;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/f;return t[0]=d*x,t[1]=(s*a-l*i)*x,t[2]=(n*i-s*o)*x,t[3]=p*x,t[4]=(l*e-s*h)*x,t[5]=(s*r-n*e)*x,t[6]=u*x,t[7]=(i*h-a*e)*x,t[8]=(o*e-i*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,n){const h=Math.cos(r),a=Math.sin(r);return this.set(i*h,i*a,-i*(h*o+a*n)+o+t,-s*a,s*h,-s*(-a*o+h*n)+n+e,0,0,1),this}scale(t,e){return this.premultiply($t.makeScale(t,e)),this}rotate(t){return this.premultiply($t.makeRotation(-t)),this}translate(t,e){return this.premultiply($t.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const $t=new Ft;function ge(c){return document.createElementNS("http://www.w3.org/1999/xhtml",c)}function Yt(c){return c<.04045?c*.0773993808:Math.pow(c*.9478672986+.0521327014,2.4)}let vt;class li{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{vt===void 0&&(vt=ge("canvas")),vt.width=t.width,vt.height=t.height;const s=vt.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=vt}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ge("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Yt(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Yt(e[i]/255)*255):e[i]=Yt(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ci=0;class di{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ci++}),this.uuid=re(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,n=s.length;o<n;o++)s[o].isDataTexture?r.push(Ht(s[o].image)):r.push(Ht(s[o]))}else r=Ht(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function Ht(c){return typeof HTMLImageElement<"u"&&c instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&c instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&c instanceof ImageBitmap?li.getDataURL(c):c.data?{data:Array.from(c.data),width:c.width,height:c.height,type:c.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let ui=0;const Zt=new U;class yt extends We{constructor(t=yt.DEFAULT_IMAGE,e=yt.DEFAULT_MAPPING,i=Lt,s=Lt,r=ni,o=ri,n=oi,h=ai,a=yt.DEFAULT_ANISOTROPY,l=hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ui++}),this.uuid=re(),this.name="",this.source=new di(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=a,this.format=n,this.internalFormat=null,this.type=h,this.offset=new xt(0,0),this.repeat=new xt(1,1),this.center=new xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=l,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Zt).x}get height(){return this.source.getSize(Zt).y}get depth(){return this.source.getSize(Zt).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Le)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case pe:t.x=t.x-Math.floor(t.x);break;case Lt:t.x=t.x<0?0:1;break;case fe:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case pe:t.y=t.y-Math.floor(t.y);break;case Lt:t.y=t.y<0?0:1;break;case fe:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}yt.DEFAULT_IMAGE=null;yt.DEFAULT_MAPPING=Le;yt.DEFAULT_ANISOTROPY=1;class V{constructor(t,e,i,s,r,o,n,h,a,l,d,p,u,f,x,y){V.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,n,h,a,l,d,p,u,f,x,y)}set(t,e,i,s,r,o,n,h,a,l,d,p,u,f,x,y){const m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=s,m[1]=r,m[5]=o,m[9]=n,m[13]=h,m[2]=a,m[6]=l,m[10]=d,m[14]=p,m[3]=u,m[7]=f,m[11]=x,m[15]=y,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new V().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/bt.setFromMatrixColumn(t,0).length(),r=1/bt.setFromMatrixColumn(t,1).length(),o=1/bt.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),n=Math.sin(i),h=Math.cos(s),a=Math.sin(s),l=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const p=o*l,u=o*d,f=n*l,x=n*d;e[0]=h*l,e[4]=-h*d,e[8]=a,e[1]=u+f*a,e[5]=p-x*a,e[9]=-n*h,e[2]=x-p*a,e[6]=f+u*a,e[10]=o*h}else if(t.order==="YXZ"){const p=h*l,u=h*d,f=a*l,x=a*d;e[0]=p+x*n,e[4]=f*n-u,e[8]=o*a,e[1]=o*d,e[5]=o*l,e[9]=-n,e[2]=u*n-f,e[6]=x+p*n,e[10]=o*h}else if(t.order==="ZXY"){const p=h*l,u=h*d,f=a*l,x=a*d;e[0]=p-x*n,e[4]=-o*d,e[8]=f+u*n,e[1]=u+f*n,e[5]=o*l,e[9]=x-p*n,e[2]=-o*a,e[6]=n,e[10]=o*h}else if(t.order==="ZYX"){const p=o*l,u=o*d,f=n*l,x=n*d;e[0]=h*l,e[4]=f*a-u,e[8]=p*a+x,e[1]=h*d,e[5]=x*a+p,e[9]=u*a-f,e[2]=-a,e[6]=n*h,e[10]=o*h}else if(t.order==="YZX"){const p=o*h,u=o*a,f=n*h,x=n*a;e[0]=h*l,e[4]=x-p*d,e[8]=f*d+u,e[1]=d,e[5]=o*l,e[9]=-n*l,e[2]=-a*l,e[6]=u*d+f,e[10]=p-x*d}else if(t.order==="XZY"){const p=o*h,u=o*a,f=n*h,x=n*a;e[0]=h*l,e[4]=-d,e[8]=a*l,e[1]=p*d+x,e[5]=o*l,e[9]=u*d-f,e[2]=f*d-u,e[6]=n*l,e[10]=x*d+p}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(pi,t,fi)}lookAt(t,e,i){const s=this.elements;return j.subVectors(t,e),j.lengthSq()===0&&(j.z=1),j.normalize(),ht.crossVectors(i,j),ht.lengthSq()===0&&(Math.abs(i.z)===1?j.x+=1e-4:j.z+=1e-4,j.normalize(),ht.crossVectors(i,j)),ht.normalize(),Wt.crossVectors(j,ht),s[0]=ht.x,s[4]=Wt.x,s[8]=j.x,s[1]=ht.y,s[5]=Wt.y,s[9]=j.y,s[2]=ht.z,s[6]=Wt.z,s[10]=j.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],n=i[4],h=i[8],a=i[12],l=i[1],d=i[5],p=i[9],u=i[13],f=i[2],x=i[6],y=i[10],m=i[14],g=i[3],w=i[7],M=i[11],_=i[15],z=s[0],v=s[4],b=s[8],E=s[12],T=s[1],k=s[5],R=s[9],C=s[13],Y=s[2],H=s[6],X=s[10],Z=s[14],O=s[3],W=s[7],N=s[11],I=s[15];return r[0]=o*z+n*T+h*Y+a*O,r[4]=o*v+n*k+h*H+a*W,r[8]=o*b+n*R+h*X+a*N,r[12]=o*E+n*C+h*Z+a*I,r[1]=l*z+d*T+p*Y+u*O,r[5]=l*v+d*k+p*H+u*W,r[9]=l*b+d*R+p*X+u*N,r[13]=l*E+d*C+p*Z+u*I,r[2]=f*z+x*T+y*Y+m*O,r[6]=f*v+x*k+y*H+m*W,r[10]=f*b+x*R+y*X+m*N,r[14]=f*E+x*C+y*Z+m*I,r[3]=g*z+w*T+M*Y+_*O,r[7]=g*v+w*k+M*H+_*W,r[11]=g*b+w*R+M*X+_*N,r[15]=g*E+w*C+M*Z+_*I,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],n=t[5],h=t[9],a=t[13],l=t[2],d=t[6],p=t[10],u=t[14],f=t[3],x=t[7],y=t[11],m=t[15];return f*(+r*h*d-s*a*d-r*n*p+i*a*p+s*n*u-i*h*u)+x*(+e*h*u-e*a*p+r*o*p-s*o*u+s*a*l-r*h*l)+y*(+e*a*d-e*n*u-r*o*d+i*o*u+r*n*l-i*a*l)+m*(-s*n*l-e*h*d+e*n*p+s*o*d-i*o*p+i*h*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],n=t[5],h=t[6],a=t[7],l=t[8],d=t[9],p=t[10],u=t[11],f=t[12],x=t[13],y=t[14],m=t[15],g=d*y*a-x*p*a+x*h*u-n*y*u-d*h*m+n*p*m,w=f*p*a-l*y*a-f*h*u+o*y*u+l*h*m-o*p*m,M=l*x*a-f*d*a+f*n*u-o*x*u-l*n*m+o*d*m,_=f*d*h-l*x*h-f*n*p+o*x*p+l*n*y-o*d*y,z=e*g+i*w+s*M+r*_;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const v=1/z;return t[0]=g*v,t[1]=(x*p*r-d*y*r-x*s*u+i*y*u+d*s*m-i*p*m)*v,t[2]=(n*y*r-x*h*r+x*s*a-i*y*a-n*s*m+i*h*m)*v,t[3]=(d*h*r-n*p*r-d*s*a+i*p*a+n*s*u-i*h*u)*v,t[4]=w*v,t[5]=(l*y*r-f*p*r+f*s*u-e*y*u-l*s*m+e*p*m)*v,t[6]=(f*h*r-o*y*r-f*s*a+e*y*a+o*s*m-e*h*m)*v,t[7]=(o*p*r-l*h*r+l*s*a-e*p*a-o*s*u+e*h*u)*v,t[8]=M*v,t[9]=(f*d*r-l*x*r-f*i*u+e*x*u+l*i*m-e*d*m)*v,t[10]=(o*x*r-f*n*r+f*i*a-e*x*a-o*i*m+e*n*m)*v,t[11]=(l*n*r-o*d*r-l*i*a+e*d*a+o*i*u-e*n*u)*v,t[12]=_*v,t[13]=(l*x*s-f*d*s+f*i*p-e*x*p-l*i*y+e*d*y)*v,t[14]=(f*n*s-o*x*s-f*i*h+e*x*h+o*i*y-e*n*y)*v,t[15]=(o*d*s-l*n*s+l*i*h-e*d*h-o*i*p+e*n*p)*v,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,n=t.y,h=t.z,a=r*o,l=r*n;return this.set(a*o+i,a*n-s*h,a*h+s*n,0,a*n+s*h,l*n+i,l*h-s*o,0,a*h-s*n,l*h+s*o,r*h*h+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,n=e._z,h=e._w,a=r+r,l=o+o,d=n+n,p=r*a,u=r*l,f=r*d,x=o*l,y=o*d,m=n*d,g=h*a,w=h*l,M=h*d,_=i.x,z=i.y,v=i.z;return s[0]=(1-(x+m))*_,s[1]=(u+M)*_,s[2]=(f-w)*_,s[3]=0,s[4]=(u-M)*z,s[5]=(1-(p+m))*z,s[6]=(y+g)*z,s[7]=0,s[8]=(f+w)*v,s[9]=(y-g)*v,s[10]=(1-(p+x))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=bt.set(s[0],s[1],s[2]).length();const o=bt.set(s[4],s[5],s[6]).length(),n=bt.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],J.copy(this);const a=1/r,l=1/o,d=1/n;return J.elements[0]*=a,J.elements[1]*=a,J.elements[2]*=a,J.elements[4]*=l,J.elements[5]*=l,J.elements[6]*=l,J.elements[8]*=d,J.elements[9]*=d,J.elements[10]*=d,e.setFromRotationMatrix(J),i.x=r,i.y=o,i.z=n,this}makePerspective(t,e,i,s,r,o,n=Tt,h=!1){const a=this.elements,l=2*r/(e-t),d=2*r/(i-s),p=(e+t)/(e-t),u=(i+s)/(i-s);let f,x;if(h)f=r/(o-r),x=o*r/(o-r);else if(n===Tt)f=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(n===me)f=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+n);return a[0]=l,a[4]=0,a[8]=p,a[12]=0,a[1]=0,a[5]=d,a[9]=u,a[13]=0,a[2]=0,a[6]=0,a[10]=f,a[14]=x,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(t,e,i,s,r,o,n=Tt,h=!1){const a=this.elements,l=2/(e-t),d=2/(i-s),p=-(e+t)/(e-t),u=-(i+s)/(i-s);let f,x;if(h)f=1/(o-r),x=o/(o-r);else if(n===Tt)f=-2/(o-r),x=-(o+r)/(o-r);else if(n===me)f=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+n);return a[0]=l,a[4]=0,a[8]=0,a[12]=p,a[1]=0,a[5]=d,a[9]=0,a[13]=u,a[2]=0,a[6]=0,a[10]=f,a[14]=x,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const bt=new U,J=new V,pi=new U(0,0,0),fi=new U(1,1,1),ht=new U,Wt=new U,j=new U,ve=new V,be=new Ut;class Bt{constructor(t=0,e=0,i=0,s=Bt.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],n=s[8],h=s[1],a=s[5],l=s[9],d=s[2],p=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(P(n,-1,1)),Math.abs(n)<.9999999?(this._x=Math.atan2(-l,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(p,a),this._z=0);break;case"YXZ":this._x=Math.asin(-P(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(n,u),this._z=Math.atan2(h,a)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(P(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-o,a)):(this._y=0,this._z=Math.atan2(h,r));break;case"ZYX":this._y=Math.asin(-P(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(p,u),this._z=Math.atan2(h,r)):(this._x=0,this._z=Math.atan2(-o,a));break;case"YZX":this._z=Math.asin(P(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-l,a),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(n,u));break;case"XZY":this._z=Math.asin(-P(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(p,a),this._y=Math.atan2(n,r)):(this._x=Math.atan2(-l,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return ve.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ve,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return be.setFromEuler(this),this.setFromQuaternion(be,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Bt.DEFAULT_ORDER="XYZ";class mi{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let xi=0;const we=new U,wt=new Ut,et=new V,Dt=new U,Et=new U,yi=new U,gi=new Ut,_e=new U(1,0,0),Me=new U(0,1,0),ze=new U(0,0,1),Ee={type:"added"},vi={type:"removed"},_t={type:"childadded",child:null},Jt={type:"childremoved",child:null};class ut extends We{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xi++}),this.uuid=re(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ut.DEFAULT_UP.clone();const t=new U,e=new Bt,i=new Ut,s=new U(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new V},normalMatrix:{value:new Ft}}),this.matrix=new V,this.matrixWorld=new V,this.matrixAutoUpdate=ut.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new mi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return wt.setFromAxisAngle(t,e),this.quaternion.multiply(wt),this}rotateOnWorldAxis(t,e){return wt.setFromAxisAngle(t,e),this.quaternion.premultiply(wt),this}rotateX(t){return this.rotateOnAxis(_e,t)}rotateY(t){return this.rotateOnAxis(Me,t)}rotateZ(t){return this.rotateOnAxis(ze,t)}translateOnAxis(t,e){return we.copy(t).applyQuaternion(this.quaternion),this.position.add(we.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_e,t)}translateY(t){return this.translateOnAxis(Me,t)}translateZ(t){return this.translateOnAxis(ze,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(et.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Dt.copy(t):Dt.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Et.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?et.lookAt(Et,Dt,this.up):et.lookAt(Dt,Et,this.up),this.quaternion.setFromRotationMatrix(et),s&&(et.extractRotation(s.matrixWorld),wt.setFromRotationMatrix(et),this.quaternion.premultiply(wt.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ee),_t.child=t,this.dispatchEvent(_t),_t.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(vi),Jt.child=t,this.dispatchEvent(Jt),Jt.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),et.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),et.multiply(t.parent.matrixWorld)),t.applyMatrix4(et),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ee),_t.child=t,this.dispatchEvent(_t),_t.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Et,t,yi),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Et,gi,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(n=>({...n,boundingBox:n.boundingBox?n.boundingBox.toJSON():void 0,boundingSphere:n.boundingSphere?n.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(n=>({...n})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(n,h){return n[h.uuid]===void 0&&(n[h.uuid]=h.toJSON(t)),h.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const n=this.geometry.parameters;if(n!==void 0&&n.shapes!==void 0){const h=n.shapes;if(Array.isArray(h))for(let a=0,l=h.length;a<l;a++){const d=h[a];r(t.shapes,d)}else r(t.shapes,h)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const n=[];for(let h=0,a=this.material.length;h<a;h++)n.push(r(t.materials,this.material[h]));s.material=n}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let n=0;n<this.children.length;n++)s.children.push(this.children[n].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let n=0;n<this.animations.length;n++){const h=this.animations[n];s.animations.push(r(t.animations,h))}}if(e){const n=o(t.geometries),h=o(t.materials),a=o(t.textures),l=o(t.images),d=o(t.shapes),p=o(t.skeletons),u=o(t.animations),f=o(t.nodes);n.length>0&&(i.geometries=n),h.length>0&&(i.materials=h),a.length>0&&(i.textures=a),l.length>0&&(i.images=l),d.length>0&&(i.shapes=d),p.length>0&&(i.skeletons=p),u.length>0&&(i.animations=u),f.length>0&&(i.nodes=f)}return i.object=s,i;function o(n){const h=[];for(const a in n){const l=n[a];delete l.metadata,h.push(l)}return h}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}ut.DEFAULT_UP=new U(0,1,0);ut.DEFAULT_MATRIX_AUTO_UPDATE=!0;ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class bi extends ut{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new V,this.projectionMatrix=new V,this.projectionMatrixInverse=new V,this.coordinateSystem=Tt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const lt=new U,Te=new xt,Se=new xt;class De extends bi{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=xe*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Gt*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return xe*2*Math.atan(Math.tan(Gt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){lt.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(lt.x,lt.y).multiplyScalar(-t/lt.z),lt.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(lt.x,lt.y).multiplyScalar(-t/lt.z)}getViewSize(t,e){return this.getViewBounds(t,Te,Se),e.subVectors(Se,Te)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Gt*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const h=o.fullWidth,a=o.fullHeight;r+=o.offsetX*s/h,e-=o.offsetY*i/a,s*=o.width/h,i*=o.height/a}const n=this.filmOffset;n!==0&&(r+=t*n/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Pe}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Pe);const ae=[[[-16,4,7.2],5.5,21,8.95],[[17,4,6.7],5.2,21,7.9],[[2,12,23],22,15,1.42],[[-4,12,-21],24,16,2.15]],wi=[[1.14,.94,1.05,1.15],[1.65,.12,.38,.68],[.32,.32,1.95,.55]],ie=[512,896],Mt=6,pt=Mt*ae.length,At=-6.75,st=256,Rt=10,Ne=new U(0,1.4,.4);function*_i(c){for(const[t,[e,i,s,r]]of ae.entries()){const o=new U(...e),n=Ne.clone().sub(o).normalize(),h=n.clone().cross(new U(0,1,0)).normalize(),a=h.clone().cross(n);for(let l=0;l<c;l++){const d=(l+.5)/c-.5,u=([2,5,1,4,0,3][l]+.5)/c-.5;yield{point:o.clone().addScaledVector(h,i*(t<2?u:d)).addScaledVector(a,s*(t<2?d:u)),normal:n,energy:r*i*s/c,index:t}}}}function Oe(){const c=new Float32Array(pt*24),t=new De;let e=0;for(const{point:i,normal:s,energy:r}of _i(Mt)){t.position.copy(i),t.lookAt(Ne),t.updateMatrixWorld();let o=0,n=0,h=0,a=0,l=1/0,d=0;for(const f of[-3.6,3.6])for(const x of[-6.9,9.8])for(const y of[-1.7,3.5]){const m=new U(f,x,y).applyMatrix4(t.matrixWorldInverse);l=Math.min(l,-m.z),d=Math.max(d,-m.z),o=Math.min(o,m.x/-m.z),n=Math.max(n,m.x/-m.z),h=Math.max(h,m.y/-m.z),a=Math.min(a,m.y/-m.z)}const p=l*.96;t.projectionMatrix.makePerspective(o*p,n*p,h*p,a*p,p,d*1.04).multiply(t.matrixWorldInverse).toArray(c,e),c.set([...i.toArray(),r,...s.toArray(),0],e+16),e+=24}return c}const Mi=1.85,zi=.38,Be=[[-4.16,1.15],[-3.1,1.2],[-2.36,1.22],[-1.56,1.12],[-1.11,.94],[-.85,.81],[-.66,.62],[-.49,.395],[-.36,.225],[-.2,.118],[-.04,.087],[.12,.087],[.28,.151],[.46,.26],[.65,.435],[.94,.77],[1.31,1.29],[2.37,1.22],[3.16,1.27],[4.12,1.38],[4.9,1.54],[5.42,1.24],[6.21,.68]];function Ei(c){let t=0;return c.map(([e,i],s)=>{const r=c[s+1],o=r?(r[1]-i)/(r[0]-e):-.2,n=o-t;return t=o,[e,n]})}const zt=128,oe=7;function*qe(c){let t=0;for(let e=0;e<oe;e++){const i=zt>>e,s=i*i*4*6;yield{mip:e,side:i,texels:new Uint8Array(c,t,s)},t+=s}if(t!==c.byteLength)throw Error("Unexpected studio probe size")}const rt=[88,184,64],Ti=[-4.4,-7.6,-2.4],Si=.1,Ai=160,Ri=16,nt=c=>c.toFixed(5),ki=ae.map(([c,t,e,i],s)=>` irradiance+=power[${s}]*visibility[${s}]*${nt(i)}*boxReflection(p,r,spread,
  vec3(${c.map(nt)}),lamps[${s*Mt}].axis.xyz,${nt(t/2)},${nt(e/2)});`).join(`
`),Ui=`
// Short, bounded cone trace for limbs between the film and the studio.
// Widen the cone with distance, then fade out at the end of the local
// trace to avoid a hard transition from nearby reflections to the probe.
vec4 nearbySurface(vec3 p,vec3 n,vec3 r,float spread){
 vec3 start=p+.085*n-vec3(${Ti.map(nt)});
 vec3 extent=vec3(${rt.map(c=>nt(c*Si))});
 float t=.12;
 vec4 hit=vec4(0.0);
 for(int i=0;i<16;i++){
  vec3 pos=start+r*t;
  vec3 bounds=abs(2.0*pos/extent-vec3(1.0));
  if(max(bounds.x,max(bounds.y,bounds.z))>=1.0){break;}
  float d=(255.0*rangeSample(pos/extent)-${nt(Ri)})/${nt(Ai)};
  float cone=.053+min(.21,t*(spread+.035));
  float coverage=(1.0-smoothstep(-.68*cone,cone,d))*smoothstep(.12,.36,t);
  coverage*=1.0-smoothstep(3.0,5.0,t);
  if(coverage>hit.w){hit=vec4(pos/extent,coverage);}
  t+=max(.074,.92*d);
  if(hit.w>.995 || t>5.0){break;}
 }
 return hit;
}
// Integrate the marginal GGX slope distribution over each interval.
// A separable approximation keeps a thin reflection continuous in motion.
float interval(float x,float radius,float spread){
 float a=x-radius;
 float b=x+radius;
 float s=spread*spread;
 return .5*(b*inversesqrt(b*b+s)-a*inversesqrt(a*a+s));
}
float boxReflection(vec3 p,vec3 r,float spread,vec3 center,vec3 axis,float hw,float hh){
 float incidence=-dot(r,axis);
 if(incidence<=.015){return 0.0;}
 float travel=dot(p-center,axis)/incidence;
 vec3 q=p+travel*r-center;
 vec3 horizontal=normalize(cross(axis,vec3(0.0,1.0,0.0)));
 vec3 vertical=cross(horizontal,axis);
 float x=dot(q,horizontal);
 float y=dot(q,vertical);
 float d=travel*spread;
 float sx=d*length(vec2(1.0,dot(horizontal,r)/incidence));
 float sy=d*length(vec2(1.0,dot(vertical,r)/incidence));
 // Concentrate the lamp behind the diffuser, with the firmer edge
 // across the short axis. Each profile integrates to the panel area.
 float wide=interval(x,hw,sx+.24*hw)*interval(y,hh,sy+.18*hh);
 if(hw>hh){
  float grad=interval(x,.62*hw,sx+.15*hw)*interval(y,.41*hh,sy+.16*hh);
  float core=interval(x,.42*hw,sx+.08*hw)*interval(y,.105*hh,sy);
  return .19*wide+.34*grad/(.62*.41)+.47*core/(.42*.105);
 }
 float strip=interval(x,.31*hw,sx)*interval(y,.90*hh,sy+.056*hh);
 return .31*wide+.69*strip/(.31*.90);
}
// Project the reflected ray onto a finite studio before sampling the
// photographic probe. A ray from a glove meets a different patch of
// the sweep than a parallel ray from the hood. Coordinates are in dm.
vec3 studioRay(vec3 p,vec3 r){
 vec3 center=vec3(0.0,11.0,.4);
 vec3 extent=vec3(27.0,${11-At},31.0);
 vec3 distanceToWall=(extent-sign(r)*(p-center))/max(abs(r),vec3(.00001));
 float t=min(distanceToWall.x,min(distanceToWall.y,distanceToWall.z));
 return normalize(p+t*r-vec3(0.0,6.5,.4));
}
vec3 probeRadiance(vec3 dir,float lod){
 vec3 encoded=studioSample(dir,lod);
 vec3 squared=encoded*encoded;
 return 64.0*squared*squared;
}
// Estimate the reflection on the second patch of rubber. The distance
// field is coarser than the render mesh, so use a broader specular lobe.
vec3 secondBounce(vec3 uv,vec3 r,vec3 dye,float room,vec3 weights){
 vec3 stepSize=vec3(1.0)/vec3(${rt.map(nt)});
 vec3 dx=vec3(stepSize.x,0.0,0.0);
 vec3 dy=vec3(0.0,stepSize.y,0.0);
 vec3 dz=vec3(0.0,0.0,stepSize.z);
 vec3 grad=vec3(rangeSample(uv+dx)-rangeSample(uv-dx),
                rangeSample(uv+dy)-rangeSample(uv-dy),
                rangeSample(uv+dz)-rangeSample(uv-dz));
 vec3 normal=grad/max(.0001,length(grad));
 vec3 ray=reflect(r,normal);
 // A 1 cm field cannot resolve a second sharp image of a softbox.
 // Filter its footprint independently and bound unresolved hot spots.
 vec3 light=probeRadiance(ray,5.5);
 float fill=2.9*room;
 vec3 incident=vec3(fill)+5.7*room*light/(vec3(.75)+light);
 // At 1 cm resolution the cone cannot resolve grazing normals.
 // Use the cosine-weighted mean of the same BRDF for this hit.
 vec3 outgoing=latexMean();
 return latexDiffuse(weights,outgoing,dye,0.0,fill)
       +latexSpecular(weights,outgoing,incident,incident);
}
vec3 coatReflection(vec3 p,vec3 r,float spread,vec4 visibility,vec4 power,float ao){
 float irradiance=0.0;
${ki}
 vec3 dir=studioRay(p,r);
 float lod=log2(max(1.0,${zt}.0*spread));
 vec3 hdr=probeRadiance(dir,lod);
 // Match the two photographed octaboxes to their sides of the rig.
 // The lower radiance of walls and flags follows indirect room power.
 vec3 ambient=min(hdr,vec3(1.55));
 float key=mix(power.x*visibility.x,power.y*visibility.y,smoothstep(-.4,.4,dir.x));
 vec3 reflected=ambient*(roomFill(power)*5.7*ao)+(hdr-ambient)*(.83*key);
 return reflected+vec3(.38*irradiance);
}`,St=[.011,.052,.22],Fi=[[.833761334,.568493426,.243855968],[-2.35053015,5.7359314,176.977142],[6056.87061,255.283554,7384.20361],[-33907.9453,111.52375,-40870.3477],[8334096,20709.9395,165551.5],[-33087554,-86332.7969,-361002.438],[52277012,138957.172,421735.312],[-36275236,-96735.6641,-233418.406],[9879989,26316.3633,46762.0664]],Ci=[[1,1,1],[11.7630787,13.3493156,729.137207],[7152.08398,489.025604,32467.6387],[-3026.27368,1446.64185,-82794.0703],[8427713,28052.6406,353833.5],[5740206,13037.8926,-185362.266],[9741833,33415.8789,-85952.1016],[-4998050,-16982.248,490469.281],[13452794,37510.4648,-324926.438]],Ii=[.0793586899,.0735207688,.0508969791],Pi=c=>Number.isInteger(c)?c+".0":String(c),je=c=>"vec3("+c.map(Pi).join(",")+")",Ae=c=>c.map(je).reduceRight((t,e)=>"("+t+"*mu+"+e+")"),[Qt,Kt,Re]=St,Li=`
// Directional-hemispherical reflectance of the oil/air dielectric.
// The same E applies to incoming and outgoing rays by reciprocity.
vec3 latexEnergy(float mu){
 return ${Ae(Fi)}/${Ae(Ci)};
}
vec3 latexMean(){
 return ${je(Ii)};
}
float latexWidth(float polish){
 return mix(${Re},${Qt},polish);
}
vec3 latexPigment(vec3 base,float seam){
 return pow(toLinear(base),vec3(1.32))*(1.0-.085*seam);
}
vec3 latexWeights(float width){
 float fine=1.0-clamp((width-${Qt})/${Kt-Qt},0.0,1.0);
 float coarse=clamp((width-${Kt})/${Re-Kt},0.0,1.0);
 return vec3(fine,1.0-fine-coarse,coarse);
}
float latexEntry(vec3 weights,float mu){
 return 1.0-dot(weights,latexEnergy(clamp(mu,0.0,1.0)));
}
// Reciprocal diffuse BRDF: rho * T(i) * T(o) / (pi * mean(T)).
// incoming already includes T(i). For uniform room radiance its cosine
// integral is exactly pi * mean(T), so those factors cancel.
vec3 latexDiffuse(vec3 weights,vec3 outgoing,vec3 pigment,float incoming,float room){
 float average=1.0-dot(weights,latexMean());
 float escape=1.0-dot(weights,outgoing);
 return pigment*escape*(incoming/(3.14159265*average)+room);
}
// Each prefiltered radiance is a normalized average, not another
// source of reflected energy. Only two adjacent lobes can be active.
vec3 latexSpecular(vec3 weights,vec3 outgoing,vec3 middle,vec3 outer){
 vec3 share=weights*outgoing;
 return share.y*middle+(share.x+share.z)*outer;
}
`,Wi=Ei(Be).map(([c,t])=>"  panelWidth+="+t.toFixed(7)+"*roundedCut(row - "+c.toFixed(4)+");").join(`
`),Xe=`
float bell(float x){return exp(-x*x);}
// Linear-light shading. The diffuse knit and the reflected softboxes
// respond separately, so a change of dye doesn't repaint the lights.
vec3 toLinear(vec3 c){
 return mix(c/12.92,pow((c+vec3(.055))/1.055,vec3(2.4)),step(vec3(.04045),c));
}
vec3 displayColor(vec3 value){
 vec3 c=max(vec3(0.0),value);
 vec3 excess=max(c-vec3(.68),vec3(0.0));
 c=min(c,vec3(.68))+.32*excess/(excess+vec3(.32));
 return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-vec3(.055),step(vec3(.0031308),c));
}
// Trowbridge-Reitz distribution and height-correlated Smith masking.
// Evaluate D * G / (4 NoV NoL) directly to keep grazing angles stable.
float ggx(vec3 v,vec3 l,vec3 n,vec3 t,vec3 b,float ax,float ay,float nv,float nl){
 vec3 h=normalize(v+l);
 vec3 proj=vec3(dot(h,t)/ax,dot(h,b)/ay,max(0.0,dot(h,n)));
 float d=dot(proj,proj);
 float distribution=1.0/(3.14159265*ax*ay*d*d);
 vec3 sv=vec3(dot(t,v)*ax,dot(b,v)*ay,nv);
 vec3 sl=vec3(dot(t,l)*ax,dot(b,l)*ay,nl);
 return distribution*.5/max(.0001,nl*length(sv)+nv*length(sl));
}
float roomFill(vec4 power){return dot(power,vec4(.035,.032,.044,.039));}
${Li}
${Ui}
// Differentiate band-limited value noise in the sheet's own coordinates.
// The gradient changes the reflected direction, not the dye. Each corner
// is shared by adjacent cells so there is no repeating wave or seam.
vec4 rubberRelief(vec3 p){
 vec3 cellPos=floor(p);
 vec3 f=fract(p);
 vec3 u=f*f*(vec3(3.0)-2.0*f);
 vec3 du=6.0*f*(vec3(1.0)-f);
 vec4 x=cellPos.x+vec4(0.0,1.0,0.0,1.0);
 vec4 y=cellPos.y+vec4(0.0,0.0,1.0,1.0);
 vec4 k=fract(x*.1031+y*.11369+vec4(cellPos.z*.13787));
 vec4 j=fract(k+vec4(.13787));
 vec4 a=fract((k+vec4(17.0))*k*(k+vec4(33.33)));
 vec4 b=fract((j+vec4(17.0))*j*(j+vec4(33.33)));
 vec4 v=mix(a,b,u.z);
 vec4 q=mix(vec4(a.x,a.z,b.x,b.z),vec4(a.y,a.w,b.y,b.w),u.x);
 float dx=mix(v.y-v.x,v.w-v.z,u.y);
 float dy=mix(q.y-q.x,q.w-q.z,u.z);
 float lo=mix(q.x,q.y,u.y);
 float hi=mix(q.z,q.w,u.y);
 return vec4(du*vec3(dx,dy,hi-lo),mix(lo,hi,u.z)-.5);
}
// Radiance from every emitter is integrated at its actual position. The
// white stage is a shadow catcher, using the same incident irradiance.
vec4 illuminate(vec3 p,vec3 n,vec3 v,vec3 warp,vec3 albedo,vec3 f0,float ax,float ay,float ao,vec4 power,float noise,float quality,vec3 bodyPos,vec3 bodyNormal,float aperture,float gap,vec4 opening,float polish,float normalSpread){
 vec3 along=warp-n*dot(n,warp);
 if(dot(along,along)<.00001){along=cross(n,vec3(.0,.0,1.0));}
 vec3 b=normalize(along);
 vec3 t=cross(b,n);
 float nv=max(.001,dot(n,v));
 // Rotate a small footprint in the tangent plane, so depth filtering
 // follows the cloth surface even on the sides of the fingers.
 float phi=6.2831853*noise;
 vec3 u=.071*(cos(phi)*t+sin(phi)*b);
 vec3 w=cross(n,u);
 float direct=0.0;
 // The incoming ray must pass the near lip too. Integrate visibility
 // from the backing point through the same opening used by the eye.
 float backingLight=0.0;
 float yarnDepth=.006+min(.012,gap);
 vec3 specular=vec3(0.0);
 vec3 lobeWeights=vec3(0.0);
 if(polish>=0.0){
  // Prefilter width in reflected direction space is twice GGX alpha.
  float width=length(vec2(ax,.315*normalSpread));
  lobeWeights=latexWeights(width);
 }
 vec3 reflected=reflect(-v,n);
 vec4 visible=vec4(0.0);
 vec4 weights=vec4(0.0);
 for(int i=0;i<${pt};i++){
  vec3 toLight=lamps[i].origin.xyz-p;
  float dist2=dot(toLight,toLight);
  vec3 l=toLight*inversesqrt(dist2);
  float nl=dot(n,l);
  float emission=power[i/${Mt}]*lamps[i].origin.w;
  if(nl>0.0 && emission>0.0){
   float irradiance=emission*max(0.0,-dot(l,lamps[i].axis.xyz))*nl/dist2;
   // During camera movement use one bilinear comparison per sample.
   float visibility=0.0;
   if(quality<.5){
    visibility=shadow(p,n,nl,i);
   }else{
    visibility=.25*(shadow(p+u,n,nl,i)+shadow(p-u,n,nl,i)
                  +shadow(p+.68*w,n,nl,i)+shadow(p-.68*w,n,nl,i));
   }
   if(polish>=0.0){
    direct+=irradiance*visibility*latexEntry(lobeWeights,nl);
    // Reuse visibility near the reflected ray on each light panel.
    float distance2=.035+max(0.0,1.0-dot(l,reflected));
    float weight=nl/(distance2*distance2);
    visible[i/${Mt}]+=weight*visibility;
    weights[i/${Mt}]+=weight;
    // The film integrates the entire panel below. Adding another
    // point-sampled specular term here would count the panel twice.
    continue;
   }
   direct+=irradiance*visibility;
   if(aperture>0.0){
    vec3 ray=lamps[i].origin.xyz-bodyPos;
    float d2=dot(ray,ray);
    vec3 dir=ray*inversesqrt(d2);
    float incident=emission*max(0.0,-dot(dir,lamps[i].axis.xyz))*max(0.0,dot(bodyNormal,dir))/d2;
    float cosIn=max(.08,dot(bodyNormal,dir));
    vec3 hit=opening.xyz+yarnDepth*(dir/cosIn-bodyNormal);
    float clear=1.0-smoothstep(.011,.026,length(hit));
    float through=mix(.26,.13+.34*clear,opening.w);
    backingLight+=incident*visibility*through;
   }
   float vh=sqrt(max(.0001,.5+.5*dot(l,v)));
   vec3 fresnel=f0+(vec3(1.0)-f0)*pow(max(0.0,1.0-vh),5.0);
   float response=irradiance*visibility*ggx(v,l,n,t,b,ax,ay,nv,nl);
   specular+=fresnel*response;
  }
 }
 // Uniform diffuse room fill, tied to the power of the lights. Ambient
 // occlusion only affects indirect light, never a visible softbox.
 float room=roomFill(power);
 vec3 radiance=vec3(0.0);
 if(polish>=0.0){
  vec3 outgoing=latexEnergy(clamp(dot(n,v),0.0,1.0));
  vec4 visibility=visible/max(weights,vec4(.0001));
  float outerSpread=${2*St[0]};
  if(lobeWeights.z>0.0){outerSpread=${2*St[2]};}
  vec3 outer=coatReflection(p,reflected,outerSpread,visibility,power,ao);
  vec3 middle=coatReflection(p,reflected,${2*St[1]},visibility,power,ao);
  vec4 hit=nearbySurface(p,n,reflected,2.0*dot(lobeWeights,vec3(${St})));
  if(hit.w>.001){
   vec3 bounce=secondBounce(hit.xyz,reflected,albedo,room,lobeWeights);
   outer=mix(outer,bounce,.94*hit.w);
   middle=mix(middle,bounce,.94*hit.w);
  }
  radiance=latexDiffuse(lobeWeights,outgoing,albedo,direct,room*ao)
          +latexSpecular(lobeWeights,outgoing,middle,outer);
 }else{
  vec3 diffuse=albedo*(vec3(1.0)-f0)*.91*(direct/3.14159265+room*ao);
  radiance=diffuse+specular;
 }
 if(aperture>0.0){
  // Matte skin-toned mannequin under the knit. Light is attenuated
  // by the surrounding yarn and the distance from the backing.
  vec3 skin=toLinear(vec3(.845,.666,.548));
  float transmission=.72+.28*exp(-gap*25.0);
  vec3 backing=skin*(transmission*backingLight/3.14159265+.33*room*ao);
  radiance=mix(radiance,backing,aperture);
 }
 return vec4(displayColor(radiance),1.0);
}
float roundedCut(float d){
 if(d<-.105){return 0.0;}
 if(d>.105){return d;}
 return (d+.105)*(d+.105)/.42;
}
float stitch(float d,float t){
 return .32*bell(d/.012)+.25*bell((abs(d)-.032)/.008)*smoothstep(-.75,.0,sin(t*166.0));
}
// The dual of the surface lattice is a network of three-way junctions.
// Look up the three adjacent cells without choosing a projection plane.
mat3 cellsAt(vec3 p,vec3 bodyNormal){
 vec3 cellPos=floor((p+vec3(${Ie.join(",")}))*${ee}.0);
 int address=int(cellPos.x+${Nt[0]}.0*(cellPos.y+${Nt[1]}.0*cellPos.z));
 vec4 range=poreSample(address);
 int first=int(range.x+${tt}.0*range.y);
 vec3 a=vec3(${Ot},0.0,0.0);
 vec3 b=-a;
 vec3 c=vec3(0.0,${Ot},0.0);
 float da=dot(a,a);
 float db=da;
 float dc=da;
 for(int j=0;j<int(range.z);j++){
  vec4 data=poreSample(first+j);
  vec3 d=p-(data.xyz/3500.0-vec3(3.5,7.0,1.0));
  float r=dot(d,d);
  if(r<dc){
   // Octahedral normals separate opposite sides of the finger webs.
   float hi=floor(data.w/256.0);
   vec2 uv=vec2(data.w-256.0*hi,hi)/127.5-vec2(1.0);
   vec3 axis=vec3(uv,1.0-abs(uv.x)-abs(uv.y));
   axis=vec3(uv-sign(uv)*max(0.0,-axis.z),axis.z);
   if(dot(axis,bodyNormal)>.14){
    if(r<da){
     c=b;dc=db;b=a;db=da;a=d;da=r;
    }else if(r<db){
     c=b;dc=db;b=d;db=r;
    }else{
     c=d;dc=r;
    }
   }
  }
 }
 return mat3(a,b,c);
}
vec3 shade(vec3 p,vec3 patternPos,vec3 normal,float edge,vec3 eye,vec3 color,vec4 params,vec2 pixel,float gap,vec4 power,vec3 footprint,vec3 sleeveCut,vec3 seamTangent,vec3 bodyNormal,float pixelSize,float normalSpread){
 vec3 v=normalize(eye-p);
 vec3 n=normalize(normal);
 float x=abs(p.x);
 float y=p.y;
 float z=p.z;
 float noise=fract(52.982*fract(dot(pixel,vec2(.06711056,.00583715))))-.5;
 float grain=noise*.012;
 float materialId=params.x;
 float gloss=params.y;
 float seam=0.0;
 float aperture=0.0;
 vec3 yarnAxis=vec3(0.0);
 float yarnWeight=0.0;
 vec4 opening=vec4(0.0);
 vec3 base=color;
 // Trace the actual collar in material coordinates. Finishing and
 // stitching follow the cut as the cloth slides, even under tension.
 float neckZ=patternPos.z-.395;
 float neckR=max(.01,length(vec2(patternPos.x,neckZ)));
 float neckCos=neckZ/neckR;
 float join=patternPos.y-(6.956-.255*neckCos-.225*neckCos*neckCos);
 float band=abs(join);
 float bodySide=1.0-smoothstep(-.015,.01,join);
 {
  float rise=patternPos.y-${Mi};
  float row=atan(patternPos.z-${zi},max(.00001,-rise))+max(0.0,rise);
  float panelWidth=${Be[0][1]};
${Wi}
  // Raglan joins land on the neckline. The hood gores are offset
  // along the rim to keep several seam allowances from stacking up.
  float rear=1.0-smoothstep(.19,.45,z);
  float frontWidth=panelWidth;
  float forward=smoothstep(.49,.88,z)*smoothstep(.28,.61,row);
  float rearWidth=1.51-.44*(y-5.17)-.028*(y-5.17)*(y-5.17);
  float back=smoothstep(4.52,5.12,y)*rear;
  float hoodAxis=mix(.395,.68,smoothstep(6.98,7.59,patternPos.y));
  float gore=mix(.77,1.0,smoothstep(6.85,7.59,patternPos.y));
  float hoodJoin=abs(abs(patternPos.x)-gore*abs(patternPos.z-hoodAxis))*.7071;
  vec3 across=vec3(0.0,1.0,0.0)-n*n.y;
  float resolved=1.0-smoothstep(.015,.06,footprint.y);
  float zip=rear*smoothstep(1.75,2.05,y)*(1.0-smoothstep(7.82,7.96,y));
  float fineSeam=1.0-smoothstep(.011,.049,length(footprint));
  vec3 gradient=cross(seamTangent,n);
  vec3 transverse=gradient/max(.000000001,length(gradient));
  float toeZ=z-mix(.56,-.33,step(0.0,p.x));
  float toeX=x-mix(2.33,1.34,step(0.0,p.x));
  if(materialId>3.5){
   // Overlapped, glued sheet joins follow the original panel boundaries.
   float width=.024;
   float frontBond=bell((abs(patternPos.x)-frontWidth)/width)*forward;
   float backBond=bell((x-rearWidth)/width)*back;
   seam=mix(bell(hoodJoin/width),frontBond+backBond,bodySide);
   seam+=bell(join/width)+sleeveCut.z*bell(sleeveCut.x/.016)+zip*bell(x/.063);
   seam+=bell((y+5.74)/width)+bell((toeZ-1.67+.32*toeX)/.016)*(1.0-smoothstep(-6.29,-6.05,y));
   float lip=join/width*bell(join/width);
   float cuff=sleeveCut.x/.016*sleeveCut.z*bell(sleeveCut.x/.016);
   n=normalize(normal+.12*resolved*lip*across+.10*fineSeam*cuff*transverse);
  }else{
   float torso=stitch(abs(patternPos.x)-frontWidth,row)*forward+stitch(x-rearWidth,y)*back;
   float hood=stitch(hoodJoin,patternPos.y)*.63*(1.0-smoothstep(9.43,9.58,y));
   seam=bodySide*torso+(1.0-bodySide)*hood;
   // Low-profile twin-needle finish, 3.6 mm between the two rows.
   float arc=atan(abs(patternPos.x),neckZ+.00001)*.70;
   float pick=smoothstep(-.45,.42,cos(arc*190.0));
   float topstitch=bell((band-.018)/.0065);
   seam+=.24*bell(join/.012)+(.09+.19*pick)*topstitch;
   // Shallow seam relief follows the surface tangent. The upper and
   // lower lips of the flat join catch opposite sides of a softbox.
   float relief=join/.014*bell(join/.014)-.4*sign(join)*(band-.018)/.0065*topstitch;
   n=normalize(n-.14*resolved*relief*across);
   seam+=zip*(stitch(x-.051,y)+.20*bell(x/.041)*(.7+.3*cos(y*157.0)));
   // The same material line drives the embedded thread in the solver.
   // Keep the flat seam narrow as it runs onto the thumb.
   float threadWidth=mix(.007,.011,smoothstep(1.26,1.85,patternPos.y));
   if(sleeveCut.y<0.0){threadWidth=.0047;}
   float threadDelta=sleeveCut.x/threadWidth;
   float needle=smoothstep(-.52,.42,cos(213.0*sleeveCut.y));
   float flank=(abs(threadDelta)-1.72)/.57;
   seam+=sleeveCut.z*(.31*bell(threadDelta)+(.072+.18*needle*fineSeam)*bell(flank));
   // Resolve a shallow valley between the stitch rows in the deformed
   // fabric tangent plane. Fade the relief below pixel resolution.
   float groove=threadDelta*bell(threadDelta)-.43*sign(threadDelta)*flank*bell(flank);
   n=normalize(n-.17*sleeveCut.z*fineSeam*groove*transverse);
   seam+=stitch(y+5.74,z+x);
   seam+=stitch(toeZ-1.67+.32*toeX,x+y)*(1.0-smoothstep(-6.29,-6.05,y));

   base*=1.0-.025*topstitch;
  }
  if(materialId>2.5 && materialId<3.5){
   float detail=1.0-smoothstep(.010,.026,pixelSize);
   float strands=1.0-smoothstep(.005,.014,pixelSize);
   float cosine=max(.08,dot(bodyNormal,v));
   vec3 slopeToEye=v/cosine-bodyNormal;
   float angleCover=max(0.0,1.0-.20*length(slopeToEye));
   float seamCover=1.0-smoothstep(.035,.26,seam);
   float average=.425*angleCover;
   aperture=average;
   if(detail>0.0){
    mat3 cells=cellsAt(patternPos,bodyNormal);
    vec3 a=cells[0];
    vec3 b=cells[1];
    vec3 c=cells[2];
    vec3 mid=.5*(a+b);
    vec3 acrossWeb=normalize(a-b);
    vec3 courseDir=cross(bodyNormal,acrossWeb);
    vec3 alongWeb=courseDir/max(.00001,length(courseDir));
    float spacing=clamp(length(a-b)/${ii},.83,1.30);
    float across=dot(mid,acrossWeb)/spacing;
    float along=dot(mid,alongWeb);
    float junction=1.0-smoothstep(.002,.019,length(c)-length(a));
    // Two yarn bundles twist around the edge between adjacent cells.
    // Reversing the edge exchanges the two yarns and preserves height.
    float theta=along*168.0;
    float offset=.0055*cos(theta);
    float tangentSlope=-.924*sin(theta);
    float height=.0049*sin(theta);
    float stretch=inversesqrt(1.0+tangentSlope*tangentSlope);
    float yarnRadius=.00595+.0025*junction;
    float d1=(across-offset)*stretch/yarnRadius;
    float d2=(across+offset)*stretch/yarnRadius;
    float z1=height+yarnRadius*sqrt(max(0.0,1.0-d1*d1));
    float z2=-height+yarnRadius*sqrt(max(0.0,1.0-d2*d2));
    float filterWidth=max(.00032,.64*pixelSize);
    float mask1=1.0-smoothstep(-filterWidth,filterWidth,(abs(d1)-1.0)*yarnRadius);
    float mask2=1.0-smoothstep(-filterWidth,filterWidth,(abs(d2)-1.0)*yarnRadius);
    float top=smoothstep(-filterWidth,filterWidth,z1-z2);
    float amount=max(mask1,mask2);
    float firstWeight=mix(1.0-mask2,1.0,top)*mask1;
    float secondWeight=(1.0-mask1*top)*mask2;
    float side=(firstWeight-secondWeight)/max(.0001,firstWeight+secondWeight);
    float u=clamp(mix(d2,d1,.5+.5*side),-.96,.96);
    // Follow the rounded cross section of the uppermost yarn. Its
    // specular axis follows the tangent through the crossing.
    float tilt=side*tangentSlope;
    vec3 acrossYarn=normalize(acrossWeb-tilt*alongWeb);
    vec3 alongYarn=alongWeb+tilt*acrossWeb;
    float fine=1.0-smoothstep(.0013,.0045,pixelSize);
    float phase=7.4*u+1.8*theta;
    float ply=(sin(phase)+.41*sin(3.0*phase))*fine;
    float rib=.58*u+.18*ply;
    float rise=side*.82*cos(theta);
    vec3 yarnNormal=acrossYarn*rib-.27*rise*alongYarn;
    float relief=amount*strands*seamCover*(1.0-.48*junction);
    n=normalize(n+relief*yarnNormal);
    yarnAxis=alongYarn;
    yarnWeight=relief;
    float crossing=height*side/.0049;
    float twist=.17*crossing+.08*ply-.23*u*u+.07*junction-.075*fine*cos(phase);
    base*=1.0+relief*twist;
    // The skin is visible only between the yarns. At oblique angles
    // the lower strand hides part of the backing under the upper one.
    float slope=abs(dot(slopeToEye,acrossWeb));
    float wall=.0055*slope;
    float openPair=1.0-amount;
    float envelope=smoothstep(-filterWidth,filterWidth,abs(across)-.0115-.002*junction);
    float openSpace=mix(envelope,openPair,strands);
    float clear=smoothstep(-filterWidth,filterWidth,abs(across)-.0098-wall);
    float hole=min(openSpace,clear);
    base*=1.0-.38*detail*(openSpace-hole);
    aperture=mix(average,hole,detail);
    opening=vec4(a-(.006+min(.012,gap))*slopeToEye,detail);
   }
   aperture*=seamCover*smoothstep(.02,.23,cosine);
  }
 }
 // The projections of the panel grain define the microfacet axes.
 float sleeve=smoothstep(1.75,2.12,x)*smoothstep(.55,1.65,y);
 float instep=1.0-smoothstep(-6.4,-5.57,y);
 float shin=1.0-smoothstep(-1.0,.6,y);
 float incline=mix(-.095*shin,.105-.31*smoothstep(3.15,4.1,y),sleeve);
 vec3 warp=normalize(vec3(sign(p.x)*incline,1.0-.8*instep,-.35*sleeve-1.35*instep));
 if(yarnWeight>0.0){
  warp=mix(warp,yarnAxis*sign(dot(yarnAxis,warp)+.00001),yarnWeight);
 }
 float rough=1.0-gloss;
 float ax=.125+.27*rough*rough;
 float ay=.40+.15*rough;
 float tint=.40*gloss;
 if(materialId>.5 && materialId<1.5){
  ax=.36+.28*rough;
  ay=.42+.29*rough;
  tint=.03*gloss;
 }else if(materialId>1.5 && materialId<2.5){
  ax=.32+.21*rough;
  ay=.09+.18*rough*rough;
  tint=.23*gloss;
 }else if(materialId>2.5 && materialId<3.5){
  ax=.25+.21*rough;
  ay=.37+.13*rough;
  tint=.065*gloss;
 }
 float thread=0.0;
 if(materialId<2.5){
  // Narrow, concentric knit loops become subpixel in the full-body view.
  // Filter the two periods separately to keep the glints stable in motion.
  float wale=(x+.43*z-y*incline)*910.0;
  float course=(y+.18*z)*1160.0;
  float fine=1.0-smoothstep(.0011,.0036,footprint.x+.43*footprint.z+abs(incline)*footprint.y);
  float crossFine=1.0-smoothstep(.001,.0029,footprint.y+.18*footprint.z);
  float fibre=sin(wale+.83*sin(course)*crossFine)*fine;
  float stitches=cos(course+.55*cos(wale)*fine)*crossFine;
  float yarnVariation=sin(143.0*x+16.0*y+z*38.0)*sin(213.0*x-14.0*y+z*63.0);
  thread=.078*fibre+.045*stitches+.044*yarnVariation*(1.0-smoothstep(.004,.017,footprint.x+footprint.z));
 }
 vec3 dye=toLinear(base)*(1.0-.57*seam);
 // Effective yarn reflectance: the dielectric surface and a fraction of
 // coloured fibre scattering share the directional lobe.
 vec3 f0=vec3(.049)+dye*tint;
 float slope=1.0+.49*seam-thread;
 float polish=-1.0;
 if(materialId>3.5){
  // Slightly uneven film and fine surface texture, fixed to the
  // material even during orbit. Filter the two scales independently.
  float macroWeight=1.0-smoothstep(.029,.093,pixelSize);
  float microWeight=1.0-smoothstep(.005,.020,pixelSize);
  vec4 sheet=vec4(0.0);
  vec4 fineSkin=vec4(0.0);
  if(macroWeight>0.0){sheet=macroWeight*rubberRelief(patternPos*10.0);}
  if(microWeight>0.0){fineSkin=microWeight*rubberRelief(patternPos*47.0);}
  vec3 bump=.008*sheet.xyz+.016*fineSkin.xyz;
  n=normalize(n+bump-n*dot(bump,n));
  polish=clamp(gloss*(1.0+.065*sheet.w+.10*fineSkin.w),0.0,1.0);
  ax=latexWidth(polish);
  ay=ax;
  dye=latexPigment(base,seam);
  slope=1.0+.18*seam;
  grain=noise*.0038;
 }
 if(params.w>.5){
  float value=clamp(gap/.10,0.0,1.0);
  vec3 heat=mix(vec3(.07,.16,.34),vec3(.04,.83,.84),min(1.0,value*2.0));
  heat=mix(heat,vec3(1.0,.74,.15),max(0.0,value*2.0-1.0));
  return heat*(.64+.36*max(0.0,dot(n,v)));
 }
 vec4 lit=illuminate(p,n,v,warp,dye,f0,ax*slope,ay*slope,edge,power,noise,params.z,patternPos,bodyNormal,aperture,gap,opening,polish,normalSpread);
 return lit.rgb+vec3(grain);
}
vec4 floorShadow(vec3 p,vec4 power){
 vec4 blocked=groundSample(p,.25);
 vec4 total=groundSample(p,.75);
 float fraction=dot(blocked*blocked,power)/(dot(total*total,power)+3.14159265*roomFill(power));
 float fade=1.0-smoothstep(6.0,${Rt}.0,length(p.xz));
 float alpha=(1.0-sqrt(1.0-clamp(fraction,0.0,1.0)))*fade;
 return vec4(vec3(0.0),alpha);
}`,he=`#version 300 es
precision highp float;
precision highp int;
struct Lamp {mat4 vp;vec4 origin;vec4 axis;};
layout(std140) uniform Studio {Lamp lamps[${pt}];};
uniform mat4 m;
uniform vec4 eye,color,params,power;
`,Di=he+`
layout(location=2) in vec3 b;
uniform int layer;
void main(){gl_Position=lamps[layer].vp*vec4(b,1.0);}
`,Ni=he+`
layout(location=0) in vec3 a;
layout(location=1) in vec3 na;
layout(location=2) in vec3 b;
layout(location=3) in vec3 nb;
layout(location=4) in float e;
layout(location=5) in vec3 thread;
out vec3 p,n,rest,cut,bodyN;
out float edge,gap;
void main(){p=b;rest=a;bodyN=na;n=nb;cut=thread;edge=e;gap=max(0.0,dot(b-a,na));gl_Position=m*vec4(p,1.);}
`,Oi=he+`
in vec3 p,n,rest,cut,bodyN;
in float edge,gap;
out vec4 frag;
uniform highp sampler2DArrayShadow depths;
uniform sampler2D floorMap;
uniform highp usampler2D poreMap;
uniform highp samplerCube reflection;
uniform highp sampler3D proximity;
float rangeSample(vec3 uv){return textureLod(proximity,uv,0.0).r;}
vec3 studioSample(vec3 direction,float lod){
 return textureLod(reflection,direction,lod).rgb;
}
vec4 poreSample(int i){
 return vec4(texelFetch(poreMap,ivec2(i%${tt},i/${tt}),0));
}
vec4 groundSample(vec3 p,float row){
 return 2.0*textureLod(floorMap,p.xz/vec2(${Rt*2}.0,${Rt*4}.0)+vec2(.5,row),0.0);
}
float shadow(vec3 p,vec3 n,float nl,int i){
 vec4 h=lamps[i].vp*vec4(p+n*(.011+.026*(1.0-nl)),1.);
 vec3 q=h.xyz/h.w*.5+.5;
 if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.)))||h.w<=0.)return 1.;
 return texture(depths,vec4(q.xy,float(i),min(1.,q.z-.00027)));
}
`+Xe+`
void main(){
 float pixelSize=eye.w*max(length(dFdx(rest)),length(dFdy(rest)));
 float normalSpread=eye.w*max(length(dFdx(n)),length(dFdy(n)));
 vec3 footprint=fwidth(p);
 vec3 seamTangent=dFdx(cut.x)*dFdy(p)-dFdy(cut.x)*dFdx(p);
 if(edge<0.0){
  if(eye.y<${At})discard;
  frag=floorShadow(p,power);return;
 }
 frag=vec4(shade(p,rest,n,edge,eye.xyz,color.xyz,params,gl_FragCoord.xy,gap,power,footprint,cut,seamTangent,normalize(bodyN),pixelSize,normalSpread),1.);}
`,Bi=`
struct Uniforms {m:mat4x4f,eye:vec4f,color:vec4f,params:vec4f,power:vec4f}
struct Lamp {vp:mat4x4f,origin:vec4f,axis:vec4f}
@group(0) @binding(0) var<uniform> ubo:Uniforms;
@group(0) @binding(1) var<uniform> lamps:array<Lamp,${pt}>;
@group(0) @binding(2) var depths:texture_depth_2d_array;
@group(0) @binding(3) var compareDepth:sampler_comparison;
@group(0) @binding(4) var floorMap:texture_2d<f32>;
@group(0) @binding(5) var linearSampler:sampler;
@group(0) @binding(6) var poreMap:texture_2d<u32>;
@group(0) @binding(7) var reflection:texture_cube<f32>;
@group(0) @binding(8) var proximity:texture_3d<f32>;
fn rangeSample(uv:vec3f)->f32{return textureSampleLevel(proximity,linearSampler,uv,0.0).r;}
fn studioSample(direction:vec3f,lod:f32)->vec3f{
 return textureSampleLevel(reflection,linearSampler,direction,lod).rgb;
}
fn poreSample(i:i32)->vec4f{
 return vec4f(textureLoad(poreMap,vec2i(i%${tt},i/${tt}),0));
}
fn groundSample(p:vec3f,row:f32)->vec4f{
 return 2.0*textureSampleLevel(floorMap,linearSampler,p.xz/vec2f(${Rt*2}.0,${Rt*4}.0)+vec2f(.5,row),0.);
}
fn shadow(p:vec3f,n:vec3f,nl:f32,i:i32)->f32{
 let h=lamps[i].vp*vec4f(p+n*(.011+.026*(1.0-nl)),1.);
 let q=h.xyz/h.w*vec3f(.5,-.5,.5)+vec3f(.5);
 if(any(q.xy<vec2f(0.))||any(q.xy>vec2f(1.))||h.w<=0.){return 1.;}
 return textureSampleCompareLevel(depths,compareDepth,q.xy,i,min(1.,q.z-.00027));
}
fn clip(p:vec4f)->vec4f{return vec4f(p.xy,(p.z+p.w)*.5,p.w);}
@vertex fn caster(@location(2) b:vec3f,@builtin(instance_index) i:u32)->@builtin(position) vec4f{
 return clip(lamps[i].vp*vec4f(b,1.));
}
struct Output {@builtin(position) coord:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) edge:f32,@location(3) gap:f32,@location(4) rest:vec3f,@location(5) cut:vec3f,@location(6) bodyN:vec3f}
@vertex fn vs(@location(0) a:vec3f,@location(1) na:vec3f,@location(2) b:vec3f,@location(3) nb:vec3f,@location(4) e:f32,@location(5) thread:vec3f)->Output{
 return Output(clip(ubo.m*vec4f(b,1.)),b,nb,e,max(0.0,dot(b-a,na)),a,thread,na);
}
`+Xe.replace(/(float|vec3|vec4|mat3) (\w+)\(([^)]*)\)\{/g,(c,t,e,i)=>"fn "+e+"("+i.split(",").map(s=>s.split(" ").reverse().join(":")).join(",")+")->"+t+"{").replace(/(int|float|vec2|vec3|vec4|mat3) (\w+)=/g,"var $2:$1=").replaceAll("mat3","mat3x3f").replaceAll(":int=",":i32=").replaceAll("int(","i32(").replaceAll("atan(","atan2(").replaceAll("float","f32").replaceAll("inversesqrt","inverseSqrt").replace(/vec([234])/g,"vec$1f")+`
@fragment fn fs(i:Output)->@location(0) vec4f{
 let pixelSize=ubo.eye.w*max(length(dpdx(i.rest)),length(dpdy(i.rest)));
 let normalSpread=ubo.eye.w*max(length(dpdx(i.n)),length(dpdy(i.n)));
 let footprint=fwidth(i.p);
 let seamTangent=dpdy(i.cut.x)*dpdx(i.p)-dpdx(i.cut.x)*dpdy(i.p);
 if(i.edge<0.0){
  if(ubo.eye.y<${At}){discard;}
  return floorShadow(i.p,ubo.power);
 }
 return vec4f(shade(i.p,i.rest,i.n,i.edge,ubo.eye.xyz,ubo.color.xyz,ubo.params,i.coord.xy,i.gap,ubo.power,footprint,i.cut,seamTangent,normalize(i.bodyN),pixelSize,normalSpread),1.);
}`,Ge=[[[1.7768,-.1461,1.7994,.6254,.7597,-.1782],[-1.8919,-.1618,1.9865,-.628,.758,-.1762],.683,.073,.102,.006,-.009,-.009,-.004],[[1.8352,-.3136,1.3736,.5097,.86,.0252],[-1.9256,-.3205,1.5611,-.529,.8483,.0213],.763,.079,.106,.001,-.022,-.005,-.004],[[1.9471,-.2252,1.015,.4864,.8495,.2045],[-2.0322,-.2287,1.2021,-.5024,.8416,.1982],.672,.076,.097,-.004,-.024,.004,-.003],[[2.0371,.1096,.7668,.5894,.7412,.3214],[-2.1218,.1064,.9532,-.5964,.7394,.3123],.482,.059,.08,-.016,-.019,.003,-.004]],it=c=>c<=0?0:c>=1?1:c*c*(3-2*c),qi=Math.PI/2;function ji(c,t,e,i){const s=new Map,r=new Uint8Array(i.length),o=[],n=Ge.flatMap(l=>l.slice(0,2)),h=n.map(()=>1/0),a=n.map(()=>-1);for(let l=0;l<i.length;l++){const d=13*l;if(!(!i[l]||c[d+1]>.62)){s.set(l,[]);for(let p=0;p<n.length;p++){const u=n[p],f=(c[d]-u[0])**2+(c[d+1]-u[1])**2+(c[d+2]-u[2])**2;f<h[p]&&(h[p]=f,a[p]=l)}}}for(let l=0;l<e;l+=3){const d=t[l],p=t[l+1],u=t[l+2];!s.has(d)||!s.has(p)||!s.has(u)||(s.get(d).push(p,u),s.get(p).push(u,d),s.get(u).push(d,p))}a.forEach((l,d)=>{l>=0&&(r[l]=d+1,o.push(l))});for(const l of[.395,.62])for(let d=0;d<o.length;d++){const p=o[d];for(const u of s.get(p))!r[u]&&c[13*u+1]<l&&(r[u]=r[p],o.push(u))}return{digit:r,queue:o}}function Xi(c,t,e,i){const{digit:s,queue:r}=ji(c,t,e,i),o=new Float32Array(3*i.length),n=new Float32Array(5*i.length);for(const h of r){const a=s[h]-1,l=Ge[a>>1],[d,p,u,f,x,y]=l[a%2],[,,m,g,w,M,_,z,v]=l,b=c[13*h]-d,E=c[13*h+1]-p,T=c[13*h+2]-u,k=f*b+x*E+y*T,R=Math.max(0,k/m),C=Math.hypot(f,x),Y=(x*b-f*E)*Math.sign(f)/C,H=C*T-y*(f*b+x*E)/C,X=it((R-.055)/.29),Z=it((R-.42)/.47),O=Y-(M+(_-M)*X)*(1-Z),W=H-(z+(v-z)*X),N=Math.hypot(O,W),I=it((m-k)/.092)*it((1.55*w-N)/(.34*w));if(!I){s[h]=0;continue}const at=Math.atan2(W,O),Q=Math.atan2(Math.max(0,g-k),N),F=Math.max(0,k-g)+g*(qi-Q),q=(g+(w-g)*it(Math.max(0,k-g)/(m-g)))*Math.cos(Q),K=.49*it((F/g-.47)/.92)*(1-.27*it((R-.7)/.3)),ot=5*h;n[ot]=at,n[ot+1]=q,n[ot+2]=F,n[ot+3]=K,n[ot+4]=I,o[3*h]=Math.abs(O)*Math.cos(K)-Math.abs(W)*Math.sin(K)+.008*it((.74-F/g)/.35),o[3*h+1]=-F,o[3*h+2]=I*it((F/g-.4)/.42)}return{digit:s,uv:n,seam:o}}const Gi=[[.52,1.94,1.98,.095,1.56,.046,.2],[.72,1.99,1.93,.115,1.52,.036,.21],[.96,2.1,1.82,.136,1.43,.042,.23],[1.16,2.19,1.7,.161,1.38,.055,.23],[1.3,2.31,1.51,.195,1.31,.055,.24],[1.45,2.45,1.31,.222,1.18,.061,.209],[1.62,2.47,1.24,.214,1.01,.059,.177],[1.85,2.47,1.16,.232,.8,.052,.15],[2.25,2.45,1,.278,.51,.039,.117],[2.75,2.42,.83,.345,.24,.026,.071],[3.2,2.43,.745,.418,.062,.013,.035],[3.55,2.45,.68,.437,-.023,.004,.012],[3.9,2.41,.54,.429,-.08,0,0],[4.26,2.34,.422,.464,-.128,0,0],[4.65,2.29,.39,.534,-.188,0,0],[5.03,2.23,.34,.556,-.245,0,0],[5.36,2.19,.32,.537,-.28,0,0]],ct=c=>c<=0?0:c>=1?1:c*c*(3-2*c);function ke(c){const t=Gi.map(([e,i,s,r,o,n,h])=>[e,i+(c?n:0),s+(c?h:0),r,o,0,0]);for(let e=1;e<t.length;e++){const i=t[e-1],s=t[e];s[5]=i[5]+Math.hypot(s[0]-i[0],s[1]-i[1],s[2]-i[2]),s[6]=i[6]+.5*(i[3]+s[3])*(s[4]-i[4])}return e=>{let i=0;for(;i+2<t.length&&e>t[i+1][0];)i++;const s=t[i],r=t[i+1],o=t[Math.max(0,i-1)],n=t[Math.min(t.length-1,i+2)],h=r[0]-s[0],a=(e-s[0])/h;return s.map((l,d)=>l+a*a*(3-2*a)*(r[d]-l)+h*a*(1-a)*((1-a)*(r[d]-o[d])/(r[0]-o[0])-a*(n[d]-l)/(n[0]-s[0])))}}function Vi(c,t,e){const i=c.length/13,s=new Int32Array(i);for(let h=0;h<i;h++)s[h]=h;function r(h){for(;h!==s[h];)s[h]=s[s[h]],h=s[h];return h}for(let h=0;h<e;h+=3)for(let a=0;a<3;a++){const l=t[h+a],d=t[h+(a+1)%3];c[13*l+1]<5.35&&c[13*d+1]<5.35&&(s[r(l)]=r(d))}const o=new Set;for(let h=0;h<i;h++)c[13*h+1]>3&&c[13*h+1]<4&&Math.abs(c[13*h])>2.4&&o.add(r(h));const n=new Uint8Array(i);for(let h=0;h<i;h++)n[h]=o.has(r(h));return n}function $i(c,t,e){const i=Vi(c,t,e),s=ke(!1),r=ke(!0),o=new Float32Array(3*(i.length+4)),n=new Float32Array(5*i.length);for(let h=0;h<i.length;h++){if(!i[h])continue;const a=13*h,l=c[a+1];if(l<.5)continue;const d=c[a]<0?r:s,[,p,u,f,x,y,m]=d(l),g=Math.abs(c[a])-p,w=c[a+2]-u,M=Math.cos(x),_=Math.sin(x),z=g*_+w*M,v=-g*M+w*_;o[3*h]=z,o[3*h+1]=y,o[3*h+2]=ct((v-.015)/(.46*f))*ct((5.35-l)/.095)*ct((l-.55)/.066);const b=d(l-.005),E=d(l+.005),T=5*h;n[T]=Math.atan2(z,v),n[T+1]=f,n[T+2]=y+(g*(E[1]-b[1])+w*(E[2]-b[2]))/(E[5]-b[5]),n[T+3]=m;const k=ct((v/f+.32)/.88)*ct((1.34-Math.abs(z)/f)/.72),R=ct((l-1.31)/.33);n[T+4]=ct((5.32-l)/.42)*ct((l-.54)/.115)*(R+(1-R)*k)}return{seam:o,cut:n,arm:i,glove:Xi(c,t,e,i)}}function Yi({seam:c,glove:t}){const e=c.slice();for(let i=0;i<t.digit.length;i++){if(!t.digit[i])continue;const s=3*i;e[s]=t.seam[s],e[s+1]=t.seam[s+1],e[s+2]=t.seam[s+2]}return e}const G=new De(24,1,.1,80);let L=document.querySelector("canvas");const Ve=()=>[L.width,L.height];function Hi(c,t,e,i){const[s,r,o,n]=new Uint32Array(c,0,4),h=new Float32Array((s+4)*13),a=new Uint32Array(r+6);h.set(new Float32Array(c,16,s*13)),a.set(new Uint32Array(c,16+s*52));for(let d=0;d<4;d++){const p=(d%2?1:-1)*13,u=(d>1?1:-1)*13;h.set([p,At,u,0,1,0,p,At,u,0,1,0,-1],(s+d)*13)}a.set([s,s+1,s+2,s+1,s+2,s+3],r);const l=$i(h.subarray(0,s*13),a,n);return[h,a,a.length,o,n,new Uint32Array(t),l,si(e),i]}async function Zi([c,t,e,,,i,s,r,o],n){const h=await navigator.gpu?.requestAdapter();if(!h)throw Error("WebGPU unavailable");const a=await h.requestDevice();a.lost.then(n),a.onuncapturederror=F=>console.warn(F.error.message);const l=navigator.gpu.getPreferredCanvasFormat(),d=a.createShaderModule({code:Bi}),p=[{arrayStride:52,attributes:[0,1,2,3,4].map(F=>({shaderLocation:F,offset:F*12,format:F===4?"float32":"float32x3"}))}],u={arrayStride:12,attributes:[{shaderLocation:5,offset:0,format:"float32x3"}]},f=4,[x,y]=await Promise.all([a.createRenderPipelineAsync({layout:"auto",vertex:{module:d,entryPoint:"vs",buffers:[...p,u]},fragment:{module:d,entryPoint:"fs",targets:[{format:l}]},multisample:{count:f},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),a.createRenderPipelineAsync({layout:"auto",vertex:{module:d,entryPoint:"caster",buffers:p},depthStencil:{format:"depth16unorm",depthWriteEnabled:!0,depthCompare:"less"}})]),m=L.getContext("webgpu");m.configure({device:a,format:l,alphaMode:"premultiplied"});function g(F,q){const K=a.createBuffer({size:F.byteLength,usage:q|GPUBufferUsage.COPY_DST});return a.queue.writeBuffer(K,0,F),K}const w=g(i,GPUBufferUsage.INDEX),M=g(s,GPUBufferUsage.VERTEX),_=g(Oe(),GPUBufferUsage.UNIFORM),z=a.createTexture({format:"depth16unorm",size:[...ie,pt],usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),v=Array.from({length:pt},(F,q)=>z.createView({dimension:"2d",baseArrayLayer:q,arrayLayerCount:1})),b=a.createSampler({compare:"less-equal",minFilter:"linear",magFilter:"linear"}),E=g(c,GPUBufferUsage.VERTEX),T=g(t,GPUBufferUsage.INDEX),k=g(new Float32Array(32),GPUBufferUsage.UNIFORM),R={binding:1,resource:{buffer:_}},C=a.createTexture({format:"rgba8unorm",size:[st,st*2],usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),Y=a.createTexture({format:"rgba16uint",size:[r.width,r.height],usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});a.queue.writeTexture({texture:Y},r.pixels,{bytesPerRow:8*r.width},[r.width,r.height]);const H=a.createTexture({format:"rgba8unorm",size:[zt,zt,6],mipLevelCount:oe,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(const{mip:F,side:q,texels:K}of qe(o))a.queue.writeTexture({texture:H,mipLevel:F},K,{bytesPerRow:4*q,rowsPerImage:q},[q,q,6]);const X=a.createSampler({minFilter:"linear",magFilter:"linear",mipmapFilter:"linear"}),Z=a.createTexture({format:"r8unorm",dimension:"3d",size:rt,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),O=F=>a.queue.writeTexture({texture:Z},F,{bytesPerRow:rt[0],rowsPerImage:rt[1]},rt);O($e());const W=a.createBindGroup({layout:y.getBindGroupLayout(0),entries:[R]}),N=a.createBindGroup({layout:x.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:k}},R,{binding:2,resource:z.createView()},{binding:3,resource:b},{binding:4,resource:C.createView()},{binding:5,resource:X},{binding:6,resource:Y.createView()},{binding:7,resource:H.createView({dimension:"cube"})},{binding:8,resource:Z.createView()}]});let I,at,Q=!0;return(F,q,K,ot)=>{if(ot&&O(ot),q&&(a.queue.writeBuffer(E,0,q),a.queue.writeTexture({texture:C},K,{bytesPerRow:4*st},[st,st*2]),Q=!0),I?.width!==L.width||I?.height!==L.height){I?.destroy(),at?.destroy();const Pt={size:Ve(),sampleCount:f,usage:GPUTextureUsage.RENDER_ATTACHMENT};I=a.createTexture({...Pt,format:"depth24plus"}),at=a.createTexture({...Pt,format:l})}a.queue.writeBuffer(k,0,F);const Xt=a.createCommandEncoder();Q&&(v.forEach((Pt,ei)=>{const gt=Xt.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:Pt,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}});gt.setPipeline(y),gt.setBindGroup(0,W),gt.setVertexBuffer(0,E),gt.setIndexBuffer(w,"uint32"),gt.drawIndexed(i.length,1,0,0,ei),gt.end()}),Q=!1);const ti=m.getCurrentTexture().createView(),mt=Xt.beginRenderPass({colorAttachments:[{view:at.createView(),resolveTarget:ti,storeOp:"discard",loadOp:"clear",clearValue:[0,0,0,0]}],depthStencilAttachment:{view:I.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});mt.setPipeline(x),mt.setVertexBuffer(1,M),mt.setBindGroup(0,N),mt.setVertexBuffer(0,E),mt.setIndexBuffer(T,"uint32"),mt.drawIndexed(e),mt.end(),a.queue.submit([Xt.finish()])}}function $e(){return new Uint8Array(rt.reduce((c,t)=>c*t)).fill(255)}function Ue([c,t,e,,,i,s,r,o]){const n=L.getContext("webgl2",{antialias:!0,preserveDrawingBuffer:!0});function h(b,E){const T=n.createProgram();for(const[k,R]of[[n.VERTEX_SHADER,b],[n.FRAGMENT_SHADER,E]]){const C=n.createShader(k);if(n.shaderSource(C,R),n.compileShader(C),!n.getShaderParameter(C,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(C));n.attachShader(T,C)}if(n.linkProgram(T),!n.getProgramParameter(T,n.LINK_STATUS))throw Error(n.getProgramInfoLog(T));return n.uniformBlockBinding(T,n.getUniformBlockIndex(T,"Studio"),0),T}const a=h(Ni,Oi),l=h(Di,`#version 300 es
void main(){}`),d=n.getUniformLocation(l,"layer");n.enable(n.DEPTH_TEST);for(const[b,E]of[[n.ARRAY_BUFFER,c],[n.ELEMENT_ARRAY_BUFFER,t],[n.UNIFORM_BUFFER,Oe()]])n.bindBuffer(b,n.createBuffer()),n.bufferData(b,E,n.STATIC_DRAW);n.bindBufferBase(n.UNIFORM_BUFFER,0,n.getParameter(n.UNIFORM_BUFFER_BINDING));for(let b=0;b<5;b++)n.enableVertexAttribArray(b),n.vertexAttribPointer(b,b===4?1:3,n.FLOAT,!1,52,b*12);const p=n.getParameter(n.ELEMENT_ARRAY_BUFFER_BINDING),u=n.getParameter(n.ARRAY_BUFFER_BINDING);n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,s,n.STATIC_DRAW),n.enableVertexAttribArray(5),n.vertexAttribPointer(5,3,n.FLOAT,!1,12,0),n.bindBuffer(n.ARRAY_BUFFER,u);const f=n.createBuffer();n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,f),n.bufferData(n.ELEMENT_ARRAY_BUFFER,i,n.STATIC_DRAW);const x=n.TEXTURE_2D_ARRAY,y=n.createTexture(),m=n.createFramebuffer();n.bindTexture(x,y),n.texStorage3D(x,1,n.DEPTH_COMPONENT16,...ie,pt),n.texParameteri(x,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(x,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(x,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(x,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.texParameteri(x,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE);const g=n.createTexture();n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,g),n.texStorage2D(n.TEXTURE_2D,1,n.RGBA8,st,2*st),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.useProgram(a),n.uniform1i(n.getUniformLocation(a,"floorMap"),1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,n.createTexture()),n.texImage2D(n.TEXTURE_2D,0,n.RGBA16UI,r.width,r.height,0,n.RGBA_INTEGER,n.UNSIGNED_SHORT,r.pixels),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),n.uniform1i(n.getUniformLocation(a,"poreMap"),2),n.activeTexture(n.TEXTURE3);const w=n.TEXTURE_CUBE_MAP;n.bindTexture(w,n.createTexture()),n.texStorage2D(w,oe,n.RGBA8,zt,zt);for(const{mip:b,side:E,texels:T}of qe(o))for(let k=0;k<6;k++)n.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+k,b,0,0,E,E,n.RGBA,n.UNSIGNED_BYTE,T,4*E*E*k);n.texParameteri(w,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.texParameteri(w,n.TEXTURE_MAG_FILTER,n.LINEAR),n.uniform1i(n.getUniformLocation(a,"reflection"),3),n.activeTexture(n.TEXTURE4);const M=n.TEXTURE_3D;n.bindTexture(M,n.createTexture()),n.texImage3D(M,0,n.R8,...rt,0,n.RED,n.UNSIGNED_BYTE,$e()),n.texParameteri(M,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(M,n.TEXTURE_MAG_FILTER,n.LINEAR);for(const b of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T,n.TEXTURE_WRAP_R])n.texParameteri(M,b,n.CLAMP_TO_EDGE);n.uniform1i(n.getUniformLocation(a,"proximity"),4),n.activeTexture(n.TEXTURE1);const[_,...z]=["m","eye","color","params","power"].map(b=>n.getUniformLocation(a,b));let v=!0;return(b,E,T,k)=>{if(k&&(n.activeTexture(n.TEXTURE4),n.texSubImage3D(M,0,0,0,0,...rt,n.RED,n.UNSIGNED_BYTE,k),n.activeTexture(n.TEXTURE1)),E&&(n.bufferSubData(n.ARRAY_BUFFER,0,E),n.texSubImage2D(n.TEXTURE_2D,0,0,0,st,2*st,n.RGBA,n.UNSIGNED_BYTE,T),v=!0),v){n.bindFramebuffer(n.FRAMEBUFFER,m),n.drawBuffers([n.NONE]),n.readBuffer(n.NONE),n.viewport(0,0,...ie),n.useProgram(l),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,f);for(let R=0;R<pt;R++)n.framebufferTextureLayer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,y,0,R),n.clear(n.DEPTH_BUFFER_BIT),n.uniform1i(d,R),n.drawElements(n.TRIANGLES,i.length,n.UNSIGNED_INT,0);n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,p),v=!1}n.useProgram(a),n.viewport(0,0,...Ve()),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.uniformMatrix4fv(_,!1,b.slice(0,16)),z.forEach((R,C)=>n.uniform4fv(R,b.slice(16+C*4,20+C*4))),n.drawElements(n.TRIANGLES,e,n.UNSIGNED_INT,0)}}async function Ji(){const c=Hi(...await Promise.all(["form","caster","pores","studio"].map(async m=>{const g=await fetch("./"+m+".bin?v=9");if(!g.ok)throw Error("Mesh unavailable: "+m);return g.arrayBuffer()})));let t,e,i=0,s,r,o;const n=document.querySelector("#loading");n&&(L.style.visibility="hidden");const h=new Worker(new URL(""+new URL("worker-BNnRVLTi.js",import.meta.url).href,import.meta.url),{type:"module"}),a=document.querySelector("#status"),l=c[6],{arm:d,cut:p,seam:u,glove:f}=l;c[6]=Yi(l);const x=new URLSearchParams(location.search).get("solver");h.postMessage({mode:x,proxy:c[5],mesh:[c[0].subarray(0,-52),c[1].subarray(0,-6),c[3],c[4],l]},[d,p,u,f.digit,f.uv,f.seam].map(m=>m.buffer)),h.onmessage=({data:m})=>{m.id===i&&(c[0].set(m.buffer),r=m.ground,o=m.distance,t(e,m.buffer,r,o),L.style.visibility="visible",n&&(n.hidden=!0),a.dataset.backend={gpu:"GPU",cpu:"CPU",software:"软件模拟"}[m.backend],a.title={gpu:"WebGPU 计算着色器",cpu:"CPU 工作线程",software:"WebGPU 软件适配器"}[m.backend],a.textContent="已完成")},h.onerror=()=>{a.textContent="计算失败",n&&(n.textContent="布料计算失败，请刷新页面")};async function y(){await new Promise(g=>setTimeout(g,700));const m=L.cloneNode();L.replaceWith(m),L=m;try{t=Ue(c)}catch{document.querySelector("#loading").hidden=!1,document.querySelector("#loading").textContent="图形设备已断开，请刷新页面";return}document.querySelector("#engine").textContent="WebGL 2",r&&t(e,c[0],r,o)}try{t=await Zi(c,y)}catch(m){console.warn(m),t=Ue(c),document.querySelector("#engine").textContent="WebGL 2"}return({angle:m,tilt:g,zoom:w,color:M,type:_,gloss:z,tension:v,height:b,cx:E,cz:T,gaps:k,baseZoom:R=w,panX:C=0,panY:Y=0,studio:H=0,moving:X=!1,compact:Z=!1})=>{s!==_+"_"+v&&(s=_+"_"+v,delete a.dataset.backend,a.removeAttribute("title"),a.textContent="计算中…",h.postMessage({tension:v,type:_,id:++i}));const O=Math.sqrt(18e5/(L.clientWidth*L.clientHeight)),W=X?Math.min(1.15,O*.55):Math.min(2,O,Math.max(devicePixelRatio,1.5)),N=Math.round(L.clientWidth*W),I=Math.round(L.clientHeight*W);(L.width!==N||L.height!==I)&&(L.width=N,L.height=I),G.aspect=N/I;const at=Z&&R<1.5;at&&(b=1.42);const Q=at?44*Math.max(1,.43/G.aspect):(R<1.5&&I/W<550?53:47.9)*Math.max(1,.56/G.aspect)/R;G.zoom=w/R,G.setViewOffset(N,I,-C*W,-Y*W,N,I),G.position.set(E+Q*Math.sin(m),b+g*Q,T+Q*Math.cos(m)),G.lookAt(E,b,T),G.updateMatrixWorld(),G.updateProjectionMatrix();const F=Math.max(1,W/devicePixelRatio);e=new Float32Array([...G.projectionMatrix.clone().multiply(G.matrixWorldInverse).elements,...G.position.toArray(),F,...M,1,_,z,X?0:1,k?1:0,...wi[H]]),r&&t(e)}}function Qi(c,t){const e=m=>document.querySelector(m),i=document.body,s=e("#sheet"),r=e("#camera-tools"),o=matchMedia("(max-width:760px), (max-width:1024px) and (max-height:560px) and (pointer:coarse)"),n=[...document.querySelectorAll("#dock button")];let h=null;function a(m){h=m;for(const g of n){const w=g===h;g.setAttribute("aria-expanded",w),document.getElementById(g.getAttribute("aria-controls")).classList.toggle("open",w)}s.classList.toggle("open",!!m),s.scrollTop=0}for(const m of n)m.onclick=()=>a(h===m?null:m);function l(){h?.focus({preventScroll:!0}),a(null)}e("#collapse").onclick=l;let d;s.addEventListener("pointerdown",m=>{!t.compact||!m.target.closest("h2")||m.target.closest("button")||(d={y:m.clientY,id:m.pointerId},s.setPointerCapture(m.pointerId))}),s.addEventListener("pointerup",m=>{d?.id===m.pointerId&&m.clientY-d.y>32&&l()}),s.addEventListener("lostpointercapture",()=>{d=null});function p(){t.compact=o.matches,i.classList.toggle("compact",t.compact),a(null),t.compact?(e("#quick").append(e("#spin"),e("#home")),e("#viewpoint").append(r)):(i.classList.remove("focus"),c.append(r),e("nav").prepend(e("#spin")),e(".zoom").append(e("#home")))}p(),o.addEventListener("change",p);function u(){i.classList.remove("focus"),document.fullscreenElement&&document.exitFullscreen().catch(()=>{})}function f(){if(document.fullscreenElement){u();return}t.compact&&i.classList.add("focus"),document.fullscreenEnabled&&c.requestFullscreen().catch(()=>{})}e("#full").onclick=e("#expand").onclick=f,e("#leave").onclick=u,document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||i.classList.remove("focus")}),document.addEventListener("keydown",m=>{m.key==="Escape"&&(i.classList.contains("focus")?u():h&&l())});const x=e("#status"),y=e("#progress");new MutationObserver(()=>{y.hidden=!e("#loading").hidden||x.textContent==="已完成",y.textContent=y.hidden?"":x.textContent}).observe(x,{childList:!0})}const Ye=[{name:"油光莱卡",gloss:86,tension:72,panel:[1.16,.94],stretch:1.16,warp:1.66,bend:.31},{name:"哑光弹力布",gloss:9,tension:60,panel:[.95,1.06],stretch:.84,warp:1.83,bend:.43},{name:"丝光缎面",gloss:51,tension:47,panel:[1.03,.76],stretch:.98,warp:1.42,bend:.36},{name:"透气网布",gloss:16,tension:54,panel:[.83,.92],stretch:.68,warp:1.72,bend:.25},{name:"亮油乳胶",gloss:96,tension:67,panel:[1.08,1.08],stretch:1.08,warp:1,bend:.38}],se=["鸢尾蓝","#505bc7"],le=[["曜石黑","#202229"],["深灰","#505560"],["银灰","#9096a0"],["亮银","#c5cbd3"],["珍珠白","#ebeced"],["香槟金","#dbb375"],["日落橙","#ee742e"],["烈焰红","#cf263d"],["酒红","#821d40"],["玫瑰粉","#ea6698"],["紫罗兰","#804ac8"],se,["海军蓝","#1a345e"],["海蓝","#087fc2"],["松石绿","#078077"]],S=c=>document.querySelector(c),Ct=c=>[...document.querySelectorAll(c)],Ki={cube:"M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10",down:"M6 9l6 6 6-6",exit:"M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6",light:"M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5",camera:"M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",shirt:"M14.5 4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M3 8l6 1v5L7 22m14-14-6 1v5l2 8M9 9h6",layers:"M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",reset:"M3 4v6h6M3 10a9 9 0 1 1 2 8",palette:"M12 3a9 9 0 1 0 0 18c4 0-1-6 4-6h2c6 0 3-12-6-12z M7 12h.5M10 8h.5M15 8h.5M17 11h.5",sliders:"M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",plus:"M5 12h14M12 5v14",minus:"M5 12h14",focus:"M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",full:"M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",spin:"M10 17c-5-.5-8-2.5-8-5 0-3 4-5 10-5s10 2 10 5c0 2-2 4-5 4.5M7 13l4 4-4 3"};Ct("[data-icon]").forEach(c=>c.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+Ki[c.dataset.icon]+'"/></svg>');const He=[[0,.73,.45,1,.16,.022],[0,4.6,.42,2.75,.16,.02],[2.13,.82,1.57,6,.84,.16],[1.89,-6.23,.84,7.8,.55,.62]],A={studio:0};let Ze,It=0,kt=!1,ne,te,Fe;function Je(){clearTimeout(Fe),!te&&(te=requestAnimationFrame(()=>{te=0,B(!0),Fe=setTimeout(()=>{kt||B()},150)}))}const B=(c=!1)=>{Ze?.({...A,moving:c===!0})};function ft(c,t,e="active"){Ct(c).forEach((i,s)=>{i.classList.toggle(e,t===s),i.setAttribute("aria-pressed",t===s)})}function ce(c){It=c;const[t,e,i,s,r,o]=He[c];Object.assign(A,{cx:t,height:e,cz:i,zoom:s,angle:r,tilt:o,baseZoom:s,panX:0,panY:0}),ft(".parts button",c,"selected"),ft(".view",0),qt(),B()}function Qe(c){const{gloss:t,tension:e}=Ye[c];S("#sample").style.backgroundImage="url(./f"+c+".webp)",A.type=c,ft("#fabrics button",c);for(const[i,s]of Object.entries({gloss:t,tension:e})){const r=S("#"+i);r.value=s,r.oninput=o=>{A[i]=r.value/100,r.previousElementSibling.value=r.value+"%",r.style.setProperty("--v",r.value+"%"),o&&B()},r.oninput()}}function de(c){const t=S("#colors input"),[e,i]=le[c]??[t.value.toUpperCase(),t.value];S("#chip").style.backgroundColor=i,ft("#colors button",c),t.parentElement.classList.toggle("active",c===-1),S("#colorname").textContent=e,A.color=i.slice(1).match(/../g).map(s=>parseInt(s,16)/255),B()}Ye.forEach(({name:c},t)=>{const e=document.createElement("button");e.textContent=c,e.style.backgroundImage="linear-gradient(transparent 35%,#080c16ba),url(./f"+t+".webp)",e.onclick=()=>{Qe(t),B()},S("#fabrics").append(e)});le.forEach(([c,t],e)=>{const i=document.createElement("button");i.title=c,i.setAttribute("aria-label",c),i.style.setProperty("--swatch",t);const[s,r,o]=t.slice(1).match(/../g).map(n=>parseInt(n,16));.299*s+.587*r+.114*o>145&&i.style.setProperty("--check","#191c23"),i.onclick=()=>de(e),S("#colors").append(i)});S("#colors").insertAdjacentHTML("beforeend",'<span title="自定义颜色"><input aria-label="自定义颜色" type="color"></span>');S("#colors input").oninput=()=>de(-1);Ct(".parts button").forEach((c,t)=>c.onclick=()=>ce(t));Ct(".view").forEach((c,t)=>c.onclick=()=>{qt(),ft(".view",t),A.angle=t*Math.PI/2,A.tilt=It===3?.49:.02,B()});function qt(){const c=kt;kt=!1,cancelAnimationFrame(ne),S("#spin").classList.remove("active"),S("#spin").setAttribute("aria-pressed","false"),c&&B()}S("#spin").onclick=()=>{if(kt)return qt();kt=!0,ft(".view",-1),S("#spin").classList.add("active"),S("#spin").setAttribute("aria-pressed","true");let c=performance.now();function t(e){A.angle+=(e-c)*52e-5,c=e,B(!0),ne=requestAnimationFrame(t)}ne=requestAnimationFrame(t)};S("#gap").onclick=()=>{A.gaps=!A.gaps,S("#scale").hidden=!A.gaps,S("#gap").textContent=A.gaps?"返回面料视图":"查看离体间隙",S("#gap").setAttribute("aria-pressed",A.gaps),B()};function Ke(c){A.studio=c,ft(".lighting button",c)}Ct(".lighting button").forEach((c,t)=>c.onclick=()=>{Ke(t),B()});S("#reset").onclick=()=>{Ke(0),A.gaps&&S("#gap").click(),Qe(0),S("#colors input").value=se[1],de(le.indexOf(se))};S("#reset").click();ce(0);S("#home").onclick=()=>ce(It);const $=S("#stage");Qi($,A);function jt(c,t=[0,0],e=t){const i=A.zoom;A.zoom=Math.max(He[It][3]*.8,Math.min(22,i*c));const s=A.zoom/i;A.panX=e[0]-(t[0]-A.panX)*s,A.panY=e[1]-(t[1]-A.panY)*s,Je()}S("#plus").onclick=()=>jt(1.15);S("#minus").onclick=()=>jt(1/1.15);function ue(c){const t=$.getBoundingClientRect();return[c.clientX-t.left-t.width/2,c.clientY-t.top-t.height/2]}$.onwheel=c=>{c.preventDefault(),jt(Math.exp(-c.deltaY*.001),ue(c))};const dt=new Map;function Ce(){const[[c,t],[e,i]]=dt.values();return{center:[(c+e)/2,(t+i)/2],span:Math.max(5,Math.hypot(c-e,t-i))}}$.onpointerdown=c=>{c.target.tagName!=="CANVAS"||dt.size>=2||($.setPointerCapture(c.pointerId),qt(),dt.set(c.pointerId,ue(c)))};$.onpointermove=c=>{if(!dt.has(c.pointerId))return;const t=dt.get(c.pointerId),e=ue(c),i=dt.size===2?Ce():null;if(dt.set(c.pointerId,e),i){const s=Ce();jt(s.span/i.span,i.center,s.center);return}ft(".view",-1),A.angle-=(e[0]-t[0])*.009,A.tilt=Math.max(-.75,Math.min(1.15,A.tilt+(e[1]-t[1])*.005)),Je()};$.onpointerup=$.onpointercancel=$.onlostpointercapture=c=>dt.delete(c.pointerId);S("#save").onclick=()=>{B();const c=S("canvas"),t=document.createElement("canvas");t.width=c.width,t.height=c.height;const e=t.getContext("2d");e.fillStyle="#fcfcfd",e.fillRect(0,0,t.width,t.height),e.drawImage(c,0,0);const i=document.createElement("a");i.href=t.toDataURL(),i.download="FIBRA.png",i.click()};try{Ze=await Ji(),B(),S("#loading").textContent="正在计算布料形状…";let c=0,t=0;new ResizeObserver(()=>{const e=$.clientWidth,i=$.clientHeight;if(!e||!i)return;const s=A.compact&&It===0?.43:.56;if(c){const r=Math.min(i,e/s)/Math.min(t,c/s);A.panX*=r,A.panY*=r}c=e,t=i,B()}).observe($)}catch(c){console.error(c),S("#loading").textContent="无法初始化 3D 渲染，请启用硬件加速"}
