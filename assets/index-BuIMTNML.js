(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const n of r.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();const Ut=[64,176,40],we=[3.2,7,1],Yt=10,J=1024,Ne=.07,It=.081;function Oe(d){const t=new Uint16Array(d),[e,i,s]=Ut,r=e*i*s,n=new Uint16Array(r);if(!t.length||t.length%4)throw Error("Invalid pore data");function h(p){const u=[],f=[];for(let x=0;x<t.length;x+=4){for(let y=0;y<3;y++){const m=t[x+y]/3500-[3.5,7,1][y]+we[y];u[y]=Math.max(0,Math.floor((m-It)*Yt)),f[y]=Math.min(Ut[y]-1,Math.floor((m+It)*Yt))}for(let y=u[2];y<=f[2];y++)for(let m=u[1];m<=f[1];m++)for(let v=u[0];v<=f[0];v++)p(v+e*(m+i*y),x)}}h(p=>n[p]++);const a=new Uint32Array(r);let o=r;for(let p=0;p<r;p++)a[p]=o,o+=n[p];const l=Math.ceil(o/J),c=new Uint16Array(J*l*4);for(let p=0;p<r;p++)c[4*p]=a[p]%J,c[4*p+1]=Math.floor(a[p]/J),c[4*p+2]=n[p];return h((p,u)=>{const f=4*a[p]++;for(let x=0;x<4;x++)c[f+x]=t[u+x]}),{pixels:c,width:J,height:l}}const _e="180",Me=300,ie=1e3,Rt=1001,se=1002,Be=1006,qe=1008,je=1009,Ve=1023,Ge="",_t=2e3,ne=2001;class ze{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const s=i[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,n=s.length;r<n;r++)s[r].call(this,t);t.target=null}}}const D=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Nt=Math.PI/180,re=180/Math.PI;function Zt(){const d=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(D[d&255]+D[d>>8&255]+D[d>>16&255]+D[d>>24&255]+"-"+D[t&255]+D[t>>8&255]+"-"+D[t>>16&15|64]+D[t>>24&255]+"-"+D[e&63|128]+D[e>>8&255]+"-"+D[e>>16&255]+D[e>>24&255]+D[i&255]+D[i>>8&255]+D[i>>16&255]+D[i>>24&255]).toLowerCase()}function F(d,t,e){return Math.max(t,Math.min(e,d))}class pt{constructor(t=0,e=0){pt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=F(this.x,t.x,e.x),this.y=F(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=F(this.x,t,e),this.y=F(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(F(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(F(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,n=this.y-t.y;return this.x=r*i-n*s+t.x,this.y=r*s+n*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Et{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,n,h){let a=i[s+0],o=i[s+1],l=i[s+2],c=i[s+3];const p=r[n+0],u=r[n+1],f=r[n+2],x=r[n+3];if(h===0){t[e+0]=a,t[e+1]=o,t[e+2]=l,t[e+3]=c;return}if(h===1){t[e+0]=p,t[e+1]=u,t[e+2]=f,t[e+3]=x;return}if(c!==x||a!==p||o!==u||l!==f){let y=1-h;const m=a*p+o*u+l*f+c*x,v=m>=0?1:-1,M=1-m*m;if(M>Number.EPSILON){const g=Math.sqrt(M),w=Math.atan2(g,m*v);y=Math.sin(y*w)/g,h=Math.sin(h*w)/g}const _=h*v;if(a=a*y+p*_,o=o*y+u*_,l=l*y+f*_,c=c*y+x*_,y===1-h){const g=1/Math.sqrt(a*a+o*o+l*l+c*c);a*=g,o*=g,l*=g,c*=g}}t[e]=a,t[e+1]=o,t[e+2]=l,t[e+3]=c}static multiplyQuaternionsFlat(t,e,i,s,r,n){const h=i[s],a=i[s+1],o=i[s+2],l=i[s+3],c=r[n],p=r[n+1],u=r[n+2],f=r[n+3];return t[e]=h*f+l*c+a*u-o*p,t[e+1]=a*f+l*p+o*c-h*u,t[e+2]=o*f+l*u+h*p-a*c,t[e+3]=l*f-h*c-a*p-o*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,n=t._order,h=Math.cos,a=Math.sin,o=h(i/2),l=h(s/2),c=h(r/2),p=a(i/2),u=a(s/2),f=a(r/2);switch(n){case"XYZ":this._x=p*l*c+o*u*f,this._y=o*u*c-p*l*f,this._z=o*l*f+p*u*c,this._w=o*l*c-p*u*f;break;case"YXZ":this._x=p*l*c+o*u*f,this._y=o*u*c-p*l*f,this._z=o*l*f-p*u*c,this._w=o*l*c+p*u*f;break;case"ZXY":this._x=p*l*c-o*u*f,this._y=o*u*c+p*l*f,this._z=o*l*f+p*u*c,this._w=o*l*c-p*u*f;break;case"ZYX":this._x=p*l*c-o*u*f,this._y=o*u*c+p*l*f,this._z=o*l*f-p*u*c,this._w=o*l*c+p*u*f;break;case"YZX":this._x=p*l*c+o*u*f,this._y=o*u*c+p*l*f,this._z=o*l*f-p*u*c,this._w=o*l*c-p*u*f;break;case"XZY":this._x=p*l*c-o*u*f,this._y=o*u*c-p*l*f,this._z=o*l*f+p*u*c,this._w=o*l*c+p*u*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+n)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],n=e[1],h=e[5],a=e[9],o=e[2],l=e[6],c=e[10],p=i+h+c;if(p>0){const u=.5/Math.sqrt(p+1);this._w=.25/u,this._x=(l-a)*u,this._y=(r-o)*u,this._z=(n-s)*u}else if(i>h&&i>c){const u=2*Math.sqrt(1+i-h-c);this._w=(l-a)/u,this._x=.25*u,this._y=(s+n)/u,this._z=(r+o)/u}else if(h>c){const u=2*Math.sqrt(1+h-i-c);this._w=(r-o)/u,this._x=(s+n)/u,this._y=.25*u,this._z=(a+l)/u}else{const u=2*Math.sqrt(1+c-i-h);this._w=(n-s)/u,this._x=(r+o)/u,this._y=(a+l)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(F(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,n=t._w,h=e._x,a=e._y,o=e._z,l=e._w;return this._x=i*l+n*h+s*o-r*a,this._y=s*l+n*a+r*h-i*o,this._z=r*l+n*o+i*a-s*h,this._w=n*l-i*h-s*a-r*o,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,n=this._w;let h=n*t._w+i*t._x+s*t._y+r*t._z;if(h<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,h=-h):this.copy(t),h>=1)return this._w=n,this._x=i,this._y=s,this._z=r,this;const a=1-h*h;if(a<=Number.EPSILON){const u=1-e;return this._w=u*n+e*this._w,this._x=u*i+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}const o=Math.sqrt(a),l=Math.atan2(o,h),c=Math.sin((1-e)*l)/o,p=Math.sin(e*l)/o;return this._w=n*c+this._w*p,this._x=i*c+this._x*p,this._y=s*c+this._y*p,this._z=r*c+this._z*p,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class S{constructor(t=0,e=0,i=0){S.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ae.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ae.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,n=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*n,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*n,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*n,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,n=t.y,h=t.z,a=t.w,o=2*(n*s-h*i),l=2*(h*e-r*s),c=2*(r*i-n*e);return this.x=e+a*o+n*c-h*l,this.y=i+a*l+h*o-r*c,this.z=s+a*c+r*l-n*o,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=F(this.x,t.x,e.x),this.y=F(this.y,t.y,e.y),this.z=F(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=F(this.x,t,e),this.y=F(this.y,t,e),this.z=F(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(F(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,n=e.x,h=e.y,a=e.z;return this.x=s*a-r*h,this.y=r*n-i*a,this.z=i*h-s*n,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ot.copy(this).projectOnVector(t),this.sub(Ot)}reflect(t){return this.sub(Ot.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(F(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ot=new S,ae=new Et;class Tt{constructor(t,e,i,s,r,n,h,a,o){Tt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,n,h,a,o)}set(t,e,i,s,r,n,h,a,o){const l=this.elements;return l[0]=t,l[1]=s,l[2]=h,l[3]=e,l[4]=r,l[5]=a,l[6]=i,l[7]=n,l[8]=o,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,n=i[0],h=i[3],a=i[6],o=i[1],l=i[4],c=i[7],p=i[2],u=i[5],f=i[8],x=s[0],y=s[3],m=s[6],v=s[1],M=s[4],_=s[7],g=s[2],w=s[5],b=s[8];return r[0]=n*x+h*v+a*g,r[3]=n*y+h*M+a*w,r[6]=n*m+h*_+a*b,r[1]=o*x+l*v+c*g,r[4]=o*y+l*M+c*w,r[7]=o*m+l*_+c*b,r[2]=p*x+u*v+f*g,r[5]=p*y+u*M+f*w,r[8]=p*m+u*_+f*b,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],n=t[4],h=t[5],a=t[6],o=t[7],l=t[8];return e*n*l-e*h*o-i*r*l+i*h*a+s*r*o-s*n*a}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],n=t[4],h=t[5],a=t[6],o=t[7],l=t[8],c=l*n-h*o,p=h*a-l*r,u=o*r-n*a,f=e*c+i*p+s*u;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/f;return t[0]=c*x,t[1]=(s*o-l*i)*x,t[2]=(h*i-s*n)*x,t[3]=p*x,t[4]=(l*e-s*a)*x,t[5]=(s*r-h*e)*x,t[6]=u*x,t[7]=(i*a-o*e)*x,t[8]=(n*e-i*r)*x,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,n,h){const a=Math.cos(r),o=Math.sin(r);return this.set(i*a,i*o,-i*(a*n+o*h)+n+t,-s*o,s*a,-s*(-o*n+a*h)+h+e,0,0,1),this}scale(t,e){return this.premultiply(Bt.makeScale(t,e)),this}rotate(t){return this.premultiply(Bt.makeRotation(-t)),this}translate(t,e){return this.premultiply(Bt.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Bt=new Tt;function oe(d){return document.createElementNS("http://www.w3.org/1999/xhtml",d)}function qt(d){return d<.04045?d*.0773993808:Math.pow(d*.9478672986+.0521327014,2.4)}let xt;class Xe{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{xt===void 0&&(xt=oe("canvas")),xt.width=t.width,xt.height=t.height;const s=xt.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=xt}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=oe("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let n=0;n<r.length;n++)r[n]=qt(r[n]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(qt(e[i]/255)*255):e[i]=qt(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Ye=0;class He{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ye++}),this.uuid=Zt(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let n=0,h=s.length;n<h;n++)s[n].isDataTexture?r.push(jt(s[n].image)):r.push(jt(s[n]))}else r=jt(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function jt(d){return typeof HTMLImageElement<"u"&&d instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&d instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&d instanceof ImageBitmap?Xe.getDataURL(d):d.data?{data:Array.from(d.data),width:d.width,height:d.height,type:d.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let $e=0;const Vt=new S;class ft extends ze{constructor(t=ft.DEFAULT_IMAGE,e=ft.DEFAULT_MAPPING,i=Rt,s=Rt,r=Be,n=qe,h=Ve,a=je,o=ft.DEFAULT_ANISOTROPY,l=Ge){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$e++}),this.uuid=Zt(),this.name="",this.source=new He(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=n,this.anisotropy=o,this.format=h,this.internalFormat=null,this.type=a,this.offset=new pt(0,0),this.repeat=new pt(1,1),this.center=new pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=l,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Vt).x}get height(){return this.source.getSize(Vt).y}get depth(){return this.source.getSize(Vt).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Me)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ie:t.x=t.x-Math.floor(t.x);break;case Rt:t.x=t.x<0?0:1;break;case se:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ie:t.y=t.y-Math.floor(t.y);break;case Rt:t.y=t.y<0?0:1;break;case se:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ft.DEFAULT_IMAGE=null;ft.DEFAULT_MAPPING=Me;ft.DEFAULT_ANISOTROPY=1;class V{constructor(t,e,i,s,r,n,h,a,o,l,c,p,u,f,x,y){V.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,n,h,a,o,l,c,p,u,f,x,y)}set(t,e,i,s,r,n,h,a,o,l,c,p,u,f,x,y){const m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=s,m[1]=r,m[5]=n,m[9]=h,m[13]=a,m[2]=o,m[6]=l,m[10]=c,m[14]=p,m[3]=u,m[7]=f,m[11]=x,m[15]=y,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new V().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/yt.setFromMatrixColumn(t,0).length(),r=1/yt.setFromMatrixColumn(t,1).length(),n=1/yt.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*n,e[9]=i[9]*n,e[10]=i[10]*n,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,n=Math.cos(i),h=Math.sin(i),a=Math.cos(s),o=Math.sin(s),l=Math.cos(r),c=Math.sin(r);if(t.order==="XYZ"){const p=n*l,u=n*c,f=h*l,x=h*c;e[0]=a*l,e[4]=-a*c,e[8]=o,e[1]=u+f*o,e[5]=p-x*o,e[9]=-h*a,e[2]=x-p*o,e[6]=f+u*o,e[10]=n*a}else if(t.order==="YXZ"){const p=a*l,u=a*c,f=o*l,x=o*c;e[0]=p+x*h,e[4]=f*h-u,e[8]=n*o,e[1]=n*c,e[5]=n*l,e[9]=-h,e[2]=u*h-f,e[6]=x+p*h,e[10]=n*a}else if(t.order==="ZXY"){const p=a*l,u=a*c,f=o*l,x=o*c;e[0]=p-x*h,e[4]=-n*c,e[8]=f+u*h,e[1]=u+f*h,e[5]=n*l,e[9]=x-p*h,e[2]=-n*o,e[6]=h,e[10]=n*a}else if(t.order==="ZYX"){const p=n*l,u=n*c,f=h*l,x=h*c;e[0]=a*l,e[4]=f*o-u,e[8]=p*o+x,e[1]=a*c,e[5]=x*o+p,e[9]=u*o-f,e[2]=-o,e[6]=h*a,e[10]=n*a}else if(t.order==="YZX"){const p=n*a,u=n*o,f=h*a,x=h*o;e[0]=a*l,e[4]=x-p*c,e[8]=f*c+u,e[1]=c,e[5]=n*l,e[9]=-h*l,e[2]=-o*l,e[6]=u*c+f,e[10]=p-x*c}else if(t.order==="XZY"){const p=n*a,u=n*o,f=h*a,x=h*o;e[0]=a*l,e[4]=-c,e[8]=o*l,e[1]=p*c+x,e[5]=n*l,e[9]=u*c-f,e[2]=f*c-u,e[6]=h*l,e[10]=x*c+p}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ze,t,Je)}lookAt(t,e,i){const s=this.elements;return q.subVectors(t,e),q.lengthSq()===0&&(q.z=1),q.normalize(),nt.crossVectors(i,q),nt.lengthSq()===0&&(Math.abs(i.z)===1?q.x+=1e-4:q.z+=1e-4,q.normalize(),nt.crossVectors(i,q)),nt.normalize(),kt.crossVectors(q,nt),s[0]=nt.x,s[4]=kt.x,s[8]=q.x,s[1]=nt.y,s[5]=kt.y,s[9]=q.y,s[2]=nt.z,s[6]=kt.z,s[10]=q.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,n=i[0],h=i[4],a=i[8],o=i[12],l=i[1],c=i[5],p=i[9],u=i[13],f=i[2],x=i[6],y=i[10],m=i[14],v=i[3],M=i[7],_=i[11],g=i[15],w=s[0],b=s[4],E=s[8],k=s[12],R=s[1],C=s[5],W=s[9],B=s[13],$=s[2],X=s[6],Y=s[10],N=s[14],U=s[3],P=s[7],A=s[11],L=s[15];return r[0]=n*w+h*R+a*$+o*U,r[4]=n*b+h*C+a*X+o*P,r[8]=n*E+h*W+a*Y+o*A,r[12]=n*k+h*B+a*N+o*L,r[1]=l*w+c*R+p*$+u*U,r[5]=l*b+c*C+p*X+u*P,r[9]=l*E+c*W+p*Y+u*A,r[13]=l*k+c*B+p*N+u*L,r[2]=f*w+x*R+y*$+m*U,r[6]=f*b+x*C+y*X+m*P,r[10]=f*E+x*W+y*Y+m*A,r[14]=f*k+x*B+y*N+m*L,r[3]=v*w+M*R+_*$+g*U,r[7]=v*b+M*C+_*X+g*P,r[11]=v*E+M*W+_*Y+g*A,r[15]=v*k+M*B+_*N+g*L,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],n=t[1],h=t[5],a=t[9],o=t[13],l=t[2],c=t[6],p=t[10],u=t[14],f=t[3],x=t[7],y=t[11],m=t[15];return f*(+r*a*c-s*o*c-r*h*p+i*o*p+s*h*u-i*a*u)+x*(+e*a*u-e*o*p+r*n*p-s*n*u+s*o*l-r*a*l)+y*(+e*o*c-e*h*u-r*n*c+i*n*u+r*h*l-i*o*l)+m*(-s*h*l-e*a*c+e*h*p+s*n*c-i*n*p+i*a*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],n=t[4],h=t[5],a=t[6],o=t[7],l=t[8],c=t[9],p=t[10],u=t[11],f=t[12],x=t[13],y=t[14],m=t[15],v=c*y*o-x*p*o+x*a*u-h*y*u-c*a*m+h*p*m,M=f*p*o-l*y*o-f*a*u+n*y*u+l*a*m-n*p*m,_=l*x*o-f*c*o+f*h*u-n*x*u-l*h*m+n*c*m,g=f*c*a-l*x*a-f*h*p+n*x*p+l*h*y-n*c*y,w=e*v+i*M+s*_+r*g;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const b=1/w;return t[0]=v*b,t[1]=(x*p*r-c*y*r-x*s*u+i*y*u+c*s*m-i*p*m)*b,t[2]=(h*y*r-x*a*r+x*s*o-i*y*o-h*s*m+i*a*m)*b,t[3]=(c*a*r-h*p*r-c*s*o+i*p*o+h*s*u-i*a*u)*b,t[4]=M*b,t[5]=(l*y*r-f*p*r+f*s*u-e*y*u-l*s*m+e*p*m)*b,t[6]=(f*a*r-n*y*r-f*s*o+e*y*o+n*s*m-e*a*m)*b,t[7]=(n*p*r-l*a*r+l*s*o-e*p*o-n*s*u+e*a*u)*b,t[8]=_*b,t[9]=(f*c*r-l*x*r-f*i*u+e*x*u+l*i*m-e*c*m)*b,t[10]=(n*x*r-f*h*r+f*i*o-e*x*o-n*i*m+e*h*m)*b,t[11]=(l*h*r-n*c*r-l*i*o+e*c*o+n*i*u-e*h*u)*b,t[12]=g*b,t[13]=(l*x*s-f*c*s+f*i*p-e*x*p-l*i*y+e*c*y)*b,t[14]=(f*h*s-n*x*s-f*i*a+e*x*a+n*i*y-e*h*y)*b,t[15]=(n*c*s-l*h*s+l*i*a-e*c*a-n*i*p+e*h*p)*b,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,n=t.x,h=t.y,a=t.z,o=r*n,l=r*h;return this.set(o*n+i,o*h-s*a,o*a+s*h,0,o*h+s*a,l*h+i,l*a-s*n,0,o*a-s*h,l*a+s*n,r*a*a+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,n){return this.set(1,i,r,0,t,1,n,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,n=e._y,h=e._z,a=e._w,o=r+r,l=n+n,c=h+h,p=r*o,u=r*l,f=r*c,x=n*l,y=n*c,m=h*c,v=a*o,M=a*l,_=a*c,g=i.x,w=i.y,b=i.z;return s[0]=(1-(x+m))*g,s[1]=(u+_)*g,s[2]=(f-M)*g,s[3]=0,s[4]=(u-_)*w,s[5]=(1-(p+m))*w,s[6]=(y+v)*w,s[7]=0,s[8]=(f+M)*b,s[9]=(y-v)*b,s[10]=(1-(p+x))*b,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=yt.set(s[0],s[1],s[2]).length();const n=yt.set(s[4],s[5],s[6]).length(),h=yt.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],H.copy(this);const o=1/r,l=1/n,c=1/h;return H.elements[0]*=o,H.elements[1]*=o,H.elements[2]*=o,H.elements[4]*=l,H.elements[5]*=l,H.elements[6]*=l,H.elements[8]*=c,H.elements[9]*=c,H.elements[10]*=c,e.setFromRotationMatrix(H),i.x=r,i.y=n,i.z=h,this}makePerspective(t,e,i,s,r,n,h=_t,a=!1){const o=this.elements,l=2*r/(e-t),c=2*r/(i-s),p=(e+t)/(e-t),u=(i+s)/(i-s);let f,x;if(a)f=r/(n-r),x=n*r/(n-r);else if(h===_t)f=-(n+r)/(n-r),x=-2*n*r/(n-r);else if(h===ne)f=-n/(n-r),x=-n*r/(n-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+h);return o[0]=l,o[4]=0,o[8]=p,o[12]=0,o[1]=0,o[5]=c,o[9]=u,o[13]=0,o[2]=0,o[6]=0,o[10]=f,o[14]=x,o[3]=0,o[7]=0,o[11]=-1,o[15]=0,this}makeOrthographic(t,e,i,s,r,n,h=_t,a=!1){const o=this.elements,l=2/(e-t),c=2/(i-s),p=-(e+t)/(e-t),u=-(i+s)/(i-s);let f,x;if(a)f=1/(n-r),x=n/(n-r);else if(h===_t)f=-2/(n-r),x=-(n+r)/(n-r);else if(h===ne)f=-1/(n-r),x=-r/(n-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+h);return o[0]=l,o[4]=0,o[8]=0,o[12]=p,o[1]=0,o[5]=c,o[9]=0,o[13]=u,o[2]=0,o[6]=0,o[10]=f,o[14]=x,o[3]=0,o[7]=0,o[11]=0,o[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const yt=new S,H=new V,Ze=new S(0,0,0),Je=new S(1,1,1),nt=new S,kt=new S,q=new S,he=new V,le=new Et;class Lt{constructor(t=0,e=0,i=0,s=Lt.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],n=s[4],h=s[8],a=s[1],o=s[5],l=s[9],c=s[2],p=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(F(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-l,u),this._z=Math.atan2(-n,r)):(this._x=Math.atan2(p,o),this._z=0);break;case"YXZ":this._x=Math.asin(-F(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(h,u),this._z=Math.atan2(a,o)):(this._y=Math.atan2(-c,r),this._z=0);break;case"ZXY":this._x=Math.asin(F(p,-1,1)),Math.abs(p)<.9999999?(this._y=Math.atan2(-c,u),this._z=Math.atan2(-n,o)):(this._y=0,this._z=Math.atan2(a,r));break;case"ZYX":this._y=Math.asin(-F(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(p,u),this._z=Math.atan2(a,r)):(this._x=0,this._z=Math.atan2(-n,o));break;case"YZX":this._z=Math.asin(F(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-l,o),this._y=Math.atan2(-c,r)):(this._x=0,this._y=Math.atan2(h,u));break;case"XZY":this._z=Math.asin(-F(n,-1,1)),Math.abs(n)<.9999999?(this._x=Math.atan2(p,o),this._y=Math.atan2(h,r)):(this._x=Math.atan2(-l,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return he.makeRotationFromQuaternion(t),this.setFromRotationMatrix(he,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return le.setFromEuler(this),this.setFromQuaternion(le,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Lt.DEFAULT_ORDER="XYZ";class Qe{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Ke=0;const ce=new S,gt=new Et,K=new V,Ft=new S,wt=new S,ti=new S,ei=new Et,de=new S(1,0,0),ue=new S(0,1,0),pe=new S(0,0,1),fe={type:"added"},ii={type:"removed"},bt={type:"childadded",child:null},Gt={type:"childremoved",child:null};class ht extends ze{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ke++}),this.uuid=Zt(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ht.DEFAULT_UP.clone();const t=new S,e=new Lt,i=new Et,s=new S(1,1,1);function r(){i.setFromEuler(e,!1)}function n(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(n),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new V},normalMatrix:{value:new Tt}}),this.matrix=new V,this.matrixWorld=new V,this.matrixAutoUpdate=ht.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ht.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Qe,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return gt.setFromAxisAngle(t,e),this.quaternion.multiply(gt),this}rotateOnWorldAxis(t,e){return gt.setFromAxisAngle(t,e),this.quaternion.premultiply(gt),this}rotateX(t){return this.rotateOnAxis(de,t)}rotateY(t){return this.rotateOnAxis(ue,t)}rotateZ(t){return this.rotateOnAxis(pe,t)}translateOnAxis(t,e){return ce.copy(t).applyQuaternion(this.quaternion),this.position.add(ce.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(de,t)}translateY(t){return this.translateOnAxis(ue,t)}translateZ(t){return this.translateOnAxis(pe,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(K.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Ft.copy(t):Ft.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),wt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?K.lookAt(wt,Ft,this.up):K.lookAt(Ft,wt,this.up),this.quaternion.setFromRotationMatrix(K),s&&(K.extractRotation(s.matrixWorld),gt.setFromRotationMatrix(K),this.quaternion.premultiply(gt.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(fe),bt.child=t,this.dispatchEvent(bt),bt.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(ii),Gt.child=t,this.dispatchEvent(Gt),Gt.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),K.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),K.multiply(t.parent.matrixWorld)),t.applyMatrix4(K),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(fe),bt.child=t,this.dispatchEvent(bt),bt.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const n=this.children[i].getObjectByProperty(t,e);if(n!==void 0)return n}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,n=s.length;r<n;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wt,t,ti),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wt,ei,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const s=this.children;for(let r=0,n=s.length;r<n;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(h=>({...h,boundingBox:h.boundingBox?h.boundingBox.toJSON():void 0,boundingSphere:h.boundingSphere?h.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(h=>({...h})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(h,a){return h[a.uuid]===void 0&&(h[a.uuid]=a.toJSON(t)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const h=this.geometry.parameters;if(h!==void 0&&h.shapes!==void 0){const a=h.shapes;if(Array.isArray(a))for(let o=0,l=a.length;o<l;o++){const c=a[o];r(t.shapes,c)}else r(t.shapes,a)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const h=[];for(let a=0,o=this.material.length;a<o;a++)h.push(r(t.materials,this.material[a]));s.material=h}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let h=0;h<this.children.length;h++)s.children.push(this.children[h].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let h=0;h<this.animations.length;h++){const a=this.animations[h];s.animations.push(r(t.animations,a))}}if(e){const h=n(t.geometries),a=n(t.materials),o=n(t.textures),l=n(t.images),c=n(t.shapes),p=n(t.skeletons),u=n(t.animations),f=n(t.nodes);h.length>0&&(i.geometries=h),a.length>0&&(i.materials=a),o.length>0&&(i.textures=o),l.length>0&&(i.images=l),c.length>0&&(i.shapes=c),p.length>0&&(i.skeletons=p),u.length>0&&(i.animations=u),f.length>0&&(i.nodes=f)}return i.object=s,i;function n(h){const a=[];for(const o in h){const l=h[o];delete l.metadata,a.push(l)}return a}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}ht.DEFAULT_UP=new S(0,1,0);ht.DEFAULT_MATRIX_AUTO_UPDATE=!0;ht.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class si extends ht{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new V,this.projectionMatrix=new V,this.projectionMatrixInverse=new V,this.coordinateSystem=_t,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const rt=new S,me=new pt,xe=new pt;class Ee extends si{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=re*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Nt*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return re*2*Math.atan(Math.tan(Nt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){rt.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(rt.x,rt.y).multiplyScalar(-t/rt.z),rt.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(rt.x,rt.y).multiplyScalar(-t/rt.z)}getViewSize(t,e){return this.getViewBounds(t,me,xe),e.subVectors(xe,me)}setViewOffset(t,e,i,s,r,n){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=n,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Nt*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const n=this.view;if(this.view!==null&&this.view.enabled){const a=n.fullWidth,o=n.fullHeight;r+=n.offsetX*s/a,e-=n.offsetY*i/o,s*=n.width/a,i*=n.height/o}const h=this.filmOffset;h!==0&&(r+=t*h/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:_e}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=_e);const Jt=[[[-16,4,7.2],5.5,21,8.95],[[17,4,6.7],5.2,21,7.9],[[2,12,23],22,15,1.42],[[-4,12,-21],24,16,2.15]],ni=[[1.14,.94,1.05,1.15],[1.65,.12,.38,.68],[.32,.32,1.95,.55]],Ht=[512,896],vt=6,lt=vt*Jt.length,Pt=-6.75,et=256,Mt=10,Te=new S(0,1.4,.4);function*ri(d){for(const[t,[e,i,s,r]]of Jt.entries()){const n=new S(...e),h=Te.clone().sub(n).normalize(),a=h.clone().cross(new S(0,1,0)).normalize(),o=a.clone().cross(h);for(let l=0;l<d;l++){const c=(l+.5)/d-.5,u=([2,5,1,4,0,3][l]+.5)/d-.5;yield{point:n.clone().addScaledVector(a,i*(t<2?u:c)).addScaledVector(o,s*(t<2?c:u)),normal:h,energy:r*i*s/d,index:t}}}}function Ae(){const d=new Float32Array(lt*24),t=new Ee;let e=0;for(const{point:i,normal:s,energy:r}of ri(vt)){t.position.copy(i),t.lookAt(Te),t.updateMatrixWorld();let n=0,h=0,a=0,o=0,l=1/0,c=0;for(const f of[-3.6,3.6])for(const x of[-6.9,9.8])for(const y of[-1.7,3.5]){const m=new S(f,x,y).applyMatrix4(t.matrixWorldInverse);l=Math.min(l,-m.z),c=Math.max(c,-m.z),n=Math.min(n,m.x/-m.z),h=Math.max(h,m.x/-m.z),a=Math.max(a,m.y/-m.z),o=Math.min(o,m.y/-m.z)}const p=l*.96;t.projectionMatrix.makePerspective(n*p,h*p,a*p,o*p,p,c*1.04).multiply(t.matrixWorldInverse).toArray(d,e),d.set([...i.toArray(),r,...s.toArray(),0],e+16),e+=24}return d}const ai=1.85,oi=.38,Se=[[-4.16,1.15],[-3.1,1.2],[-2.36,1.22],[-1.56,1.12],[-1.11,.94],[-.85,.81],[-.66,.62],[-.49,.395],[-.36,.225],[-.2,.118],[-.04,.087],[.12,.087],[.28,.151],[.46,.26],[.65,.435],[.94,.77],[1.31,1.29],[2.37,1.22],[3.16,1.27],[4.12,1.38],[4.9,1.54],[5.42,1.24],[6.21,.68]];function hi(d){let t=0;return d.map(([e,i],s)=>{const r=d[s+1],n=r?(r[1]-i)/(r[0]-e):-.2,h=n-t;return t=n,[e,h]})}const Ct=d=>d.toFixed(5),li=Jt.map(([d,t,e,i],s)=>` irradiance+=power[${s}]*visibility[${s}]*${Ct(i)}*boxReflection(p,r,spread,
  vec3(${d.map(Ct)}),lamps[${s*vt}].axis.xyz,${Ct(t/2)},${Ct(e/2)});`).join(`
`),ci=`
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
float coatReflection(vec3 p,vec3 r,float spread,vec4 visibility,vec4 power,float ao){
 float irradiance=0.0;
${li}
 // Approximate indirect light from the white sweep and ceiling using
 // the same room power as the diffuse pass, with darker vertical walls.
 float sweep=1.0-smoothstep(-.72,.015,r.y);
 float ceiling=smoothstep(.18,1.0,r.y);
 float fill=roomFill(power)*(.12+4.6*sweep+4.1*ceiling*ceiling);
 return irradiance+fill*ao;
}`,di=hi(Se).map(([d,t])=>"  panelWidth+="+t.toFixed(7)+"*roundedCut(row - "+d.toFixed(4)+");").join(`
`),Re=`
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
${ci}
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
 vec3 reflected=reflect(-v,n);
 vec4 visible=vec4(0.0);
 vec4 weights=vec4(0.0);
 for(int i=0;i<${lt};i++){
  vec3 toLight=lamps[i].origin.xyz-p;
  float dist2=dot(toLight,toLight);
  vec3 l=toLight*inversesqrt(dist2);
  float nl=dot(n,l);
  float emission=power[i/${vt}]*lamps[i].origin.w;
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
   direct+=irradiance*visibility;
   if(polish>=0.0){
    // Reuse visibility near the reflected ray on each light panel.
    float distance2=.035+max(0.0,1.0-dot(l,reflected));
    float weight=nl/(distance2*distance2);
    visible[i/${vt}]+=weight*visibility;
    weights[i/${vt}]+=weight;
   }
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
   specular+=fresnel*(irradiance*visibility*ggx(v,l,n,t,b,ax,ay,nv,nl));
  }
 }
 // Uniform diffuse room fill, tied to the power of the lights. Ambient
 // occlusion only affects indirect light, never a visible softbox.
 float room=roomFill(power);
 vec3 diffuse=albedo*(vec3(1.0)-f0)*.91*(direct/3.14159265+room*ao);
 vec3 radiance=diffuse+specular;
 if(polish>=0.0){
  // Oil/air IOR ~1.45. Pigment affects the body, not the white reflection.
  // Split the reflected energy between a smooth film and broader rubber.
  float smoothness=polish*polish;
  float spread=.016+.21*(1.0-polish)*(1.0-polish);
  spread=length(vec2(spread,.63*normalSpread));
  float film=coatReflection(p,reflected,spread,visible/max(weights,vec4(.0001)),power,ao);
  float fresnel=f0.x+(1.0-f0.x)*pow(clamp(1.0-nv,0.0,1.0),5.0);
  float share=.18+.77*smoothness;
  radiance=diffuse*(1.0-fresnel)+mix(specular,vec3(fresnel*film),share);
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
 vec3 cellPos=floor((p+vec3(${we.join(",")}))*${Yt}.0);
 int address=int(cellPos.x+${Ut[0]}.0*(cellPos.y+${Ut[1]}.0*cellPos.z));
 vec4 range=poreSample(address);
 int first=int(range.x+${J}.0*range.y);
 vec3 a=vec3(${It},0.0,0.0);
 vec3 b=-a;
 vec3 c=vec3(0.0,${It},0.0);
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
  float rise=patternPos.y-${ai};
  float row=atan(patternPos.z-${oi},max(.00001,-rise))+max(0.0,rise);
  float panelWidth=${Se[0][1]};
${di}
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
    float spacing=clamp(length(a-b)/${Ne},.83,1.30);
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
  polish=gloss;
  ax=.145+.29*rough;
  ay=ax;
  f0=vec3(.034);
  dye=pow(toLinear(base),vec3(1.32))*(1.0-.085*seam);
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
 float fade=1.0-smoothstep(6.0,${Mt}.0,length(p.xz));
 float alpha=(1.0-sqrt(1.0-clamp(fraction,0.0,1.0)))*fade;
 return vec4(vec3(0.0),alpha);
}`,Qt=`#version 300 es
precision highp float;
precision highp int;
struct Lamp {mat4 vp;vec4 origin;vec4 axis;};
layout(std140) uniform Studio {Lamp lamps[${lt}];};
uniform mat4 m;
uniform vec4 eye,color,params,power;
`,ui=Qt+`
layout(location=2) in vec3 b;
uniform int layer;
void main(){gl_Position=lamps[layer].vp*vec4(b,1.0);}
`,pi=Qt+`
layout(location=0) in vec3 a;
layout(location=1) in vec3 na;
layout(location=2) in vec3 b;
layout(location=3) in vec3 nb;
layout(location=4) in float e;
layout(location=5) in vec3 thread;
out vec3 p,n,rest,cut,bodyN;
out float edge,gap;
void main(){p=b;rest=a;bodyN=na;n=nb;cut=thread;edge=e;gap=max(0.0,dot(b-a,na));gl_Position=m*vec4(p,1.);}
`,fi=Qt+`
in vec3 p,n,rest,cut,bodyN;
in float edge,gap;
out vec4 frag;
uniform highp sampler2DArrayShadow depths;
uniform sampler2D floorMap;
uniform highp usampler2D poreMap;
vec4 poreSample(int i){
 return vec4(texelFetch(poreMap,ivec2(i%${J},i/${J}),0));
}
vec4 groundSample(vec3 p,float row){
 return 2.0*textureLod(floorMap,p.xz/vec2(${Mt*2}.0,${Mt*4}.0)+vec2(.5,row),0.0);
}
float shadow(vec3 p,vec3 n,float nl,int i){
 vec4 h=lamps[i].vp*vec4(p+n*(.011+.026*(1.0-nl)),1.);
 vec3 q=h.xyz/h.w*.5+.5;
 if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.)))||h.w<=0.)return 1.;
 return texture(depths,vec4(q.xy,float(i),min(1.,q.z-.00027)));
}
`+Re+`
void main(){
 float pixelSize=eye.w*max(length(dFdx(rest)),length(dFdy(rest)));
 float normalSpread=eye.w*max(length(dFdx(n)),length(dFdy(n)));
 vec3 footprint=fwidth(p);
 vec3 seamTangent=dFdx(cut.x)*dFdy(p)-dFdy(cut.x)*dFdx(p);
 if(edge<0.0){
  if(eye.y<${Pt})discard;
  frag=floorShadow(p,power);return;
 }
 frag=vec4(shade(p,rest,n,edge,eye.xyz,color.xyz,params,gl_FragCoord.xy,gap,power,footprint,cut,seamTangent,normalize(bodyN),pixelSize,normalSpread),1.);}
`,mi=`
struct Uniforms {m:mat4x4f,eye:vec4f,color:vec4f,params:vec4f,power:vec4f}
struct Lamp {vp:mat4x4f,origin:vec4f,axis:vec4f}
@group(0) @binding(0) var<uniform> ubo:Uniforms;
@group(0) @binding(1) var<uniform> lamps:array<Lamp,${lt}>;
@group(0) @binding(2) var depths:texture_depth_2d_array;
@group(0) @binding(3) var compareDepth:sampler_comparison;
@group(0) @binding(4) var floorMap:texture_2d<f32>;
@group(0) @binding(5) var linearSampler:sampler;
@group(0) @binding(6) var poreMap:texture_2d<u32>;
fn poreSample(i:i32)->vec4f{
 return vec4f(textureLoad(poreMap,vec2i(i%${J},i/${J}),0));
}
fn groundSample(p:vec3f,row:f32)->vec4f{
 return 2.0*textureSampleLevel(floorMap,linearSampler,p.xz/vec2f(${Mt*2}.0,${Mt*4}.0)+vec2f(.5,row),0.);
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
`+Re.replace(/(float|vec3|vec4|mat3) (\w+)\(([^)]*)\)\{/g,(d,t,e,i)=>"fn "+e+"("+i.split(",").map(s=>s.split(" ").reverse().join(":")).join(",")+")->"+t+"{").replace(/(int|float|vec2|vec3|vec4|mat3) (\w+)=/g,"var $2:$1=").replaceAll("mat3","mat3x3f").replaceAll(":int=",":i32=").replaceAll("int(","i32(").replaceAll("atan(","atan2(").replaceAll("float","f32").replaceAll("inversesqrt","inverseSqrt").replace(/vec([234])/g,"vec$1f")+`
@fragment fn fs(i:Output)->@location(0) vec4f{
 let pixelSize=ubo.eye.w*max(length(dpdx(i.rest)),length(dpdy(i.rest)));
 let normalSpread=ubo.eye.w*max(length(dpdx(i.n)),length(dpdy(i.n)));
 let footprint=fwidth(i.p);
 let seamTangent=dpdy(i.cut.x)*dpdx(i.p)-dpdx(i.cut.x)*dpdy(i.p);
 if(i.edge<0.0){
  if(ubo.eye.y<${Pt}){discard;}
  return floorShadow(i.p,ubo.power);
 }
 return vec4f(shade(i.p,i.rest,i.n,i.edge,ubo.eye.xyz,ubo.color.xyz,ubo.params,i.coord.xy,i.gap,ubo.power,footprint,i.cut,seamTangent,normalize(i.bodyN),pixelSize,normalSpread),1.);
}`,ke=[[[1.7768,-.1461,1.7994,.6254,.7597,-.1782],[-1.8919,-.1618,1.9865,-.628,.758,-.1762],.683,.073,.102,.006,-.009,-.009,-.004],[[1.8352,-.3136,1.3736,.5097,.86,.0252],[-1.9256,-.3205,1.5611,-.529,.8483,.0213],.763,.079,.106,.001,-.022,-.005,-.004],[[1.9471,-.2252,1.015,.4864,.8495,.2045],[-2.0322,-.2287,1.2021,-.5024,.8416,.1982],.672,.076,.097,-.004,-.024,.004,-.003],[[2.0371,.1096,.7668,.5894,.7412,.3214],[-2.1218,.1064,.9532,-.5964,.7394,.3123],.482,.059,.08,-.016,-.019,.003,-.004]],tt=d=>d<=0?0:d>=1?1:d*d*(3-2*d),xi=Math.PI/2;function yi(d,t,e,i){const s=new Map,r=new Uint8Array(i.length),n=[],h=ke.flatMap(l=>l.slice(0,2)),a=h.map(()=>1/0),o=h.map(()=>-1);for(let l=0;l<i.length;l++){const c=13*l;if(!(!i[l]||d[c+1]>.62)){s.set(l,[]);for(let p=0;p<h.length;p++){const u=h[p],f=(d[c]-u[0])**2+(d[c+1]-u[1])**2+(d[c+2]-u[2])**2;f<a[p]&&(a[p]=f,o[p]=l)}}}for(let l=0;l<e;l+=3){const c=t[l],p=t[l+1],u=t[l+2];!s.has(c)||!s.has(p)||!s.has(u)||(s.get(c).push(p,u),s.get(p).push(u,c),s.get(u).push(c,p))}o.forEach((l,c)=>{l>=0&&(r[l]=c+1,n.push(l))});for(const l of[.395,.62])for(let c=0;c<n.length;c++){const p=n[c];for(const u of s.get(p))!r[u]&&d[13*u+1]<l&&(r[u]=r[p],n.push(u))}return{digit:r,queue:n}}function gi(d,t,e,i){const{digit:s,queue:r}=yi(d,t,e,i),n=new Float32Array(3*i.length),h=new Float32Array(5*i.length);for(const a of r){const o=s[a]-1,l=ke[o>>1],[c,p,u,f,x,y]=l[o%2],[,,m,v,M,_,g,w,b]=l,E=d[13*a]-c,k=d[13*a+1]-p,R=d[13*a+2]-u,C=f*E+x*k+y*R,W=Math.max(0,C/m),B=Math.hypot(f,x),$=(x*E-f*k)*Math.sign(f)/B,X=B*R-y*(f*E+x*k)/B,Y=tt((W-.055)/.29),N=tt((W-.42)/.47),U=$-(_+(g-_)*Y)*(1-N),P=X-(w+(b-w)*Y),A=Math.hypot(U,P),L=tt((m-C)/.092)*tt((1.55*M-A)/(.34*M));if(!L){s[a]=0;continue}const Z=Math.atan2(P,U),it=Math.atan2(Math.max(0,v-C),A),dt=Math.max(0,C-v)+v*(xi-it),Q=(v+(M-v)*tt(Math.max(0,C-v)/(m-v)))*Math.cos(it),st=.49*tt((dt/v-.47)/.92)*(1-.27*tt((W-.7)/.3)),ut=5*a;h[ut]=Z,h[ut+1]=Q,h[ut+2]=dt,h[ut+3]=st,h[ut+4]=L,n[3*a]=Math.abs(U)*Math.cos(st)-Math.abs(P)*Math.sin(st)+.008*tt((.74-dt/v)/.35),n[3*a+1]=-dt,n[3*a+2]=L*tt((dt/v-.4)/.42)}return{digit:s,uv:h,seam:n}}const bi=[[.52,1.94,1.98,.095,1.56,.046,.2],[.72,1.99,1.93,.115,1.52,.036,.21],[.96,2.1,1.82,.136,1.43,.042,.23],[1.16,2.19,1.7,.161,1.38,.055,.23],[1.3,2.31,1.51,.195,1.31,.055,.24],[1.45,2.45,1.31,.222,1.18,.061,.209],[1.62,2.47,1.24,.214,1.01,.059,.177],[1.85,2.47,1.16,.232,.8,.052,.15],[2.25,2.45,1,.278,.51,.039,.117],[2.75,2.42,.83,.345,.24,.026,.071],[3.2,2.43,.745,.418,.062,.013,.035],[3.55,2.45,.68,.437,-.023,.004,.012],[3.9,2.41,.54,.429,-.08,0,0],[4.26,2.34,.422,.464,-.128,0,0],[4.65,2.29,.39,.534,-.188,0,0],[5.03,2.23,.34,.556,-.245,0,0],[5.36,2.19,.32,.537,-.28,0,0]],at=d=>d<=0?0:d>=1?1:d*d*(3-2*d);function ye(d){const t=bi.map(([e,i,s,r,n,h,a])=>[e,i+(d?h:0),s+(d?a:0),r,n,0,0]);for(let e=1;e<t.length;e++){const i=t[e-1],s=t[e];s[5]=i[5]+Math.hypot(s[0]-i[0],s[1]-i[1],s[2]-i[2]),s[6]=i[6]+.5*(i[3]+s[3])*(s[4]-i[4])}return e=>{let i=0;for(;i+2<t.length&&e>t[i+1][0];)i++;const s=t[i],r=t[i+1],n=t[Math.max(0,i-1)],h=t[Math.min(t.length-1,i+2)],a=r[0]-s[0],o=(e-s[0])/a;return s.map((l,c)=>l+o*o*(3-2*o)*(r[c]-l)+a*o*(1-o)*((1-o)*(r[c]-n[c])/(r[0]-n[0])-o*(h[c]-l)/(h[0]-s[0])))}}function vi(d,t,e){const i=d.length/13,s=new Int32Array(i);for(let a=0;a<i;a++)s[a]=a;function r(a){for(;a!==s[a];)s[a]=s[s[a]],a=s[a];return a}for(let a=0;a<e;a+=3)for(let o=0;o<3;o++){const l=t[a+o],c=t[a+(o+1)%3];d[13*l+1]<5.35&&d[13*c+1]<5.35&&(s[r(l)]=r(c))}const n=new Set;for(let a=0;a<i;a++)d[13*a+1]>3&&d[13*a+1]<4&&Math.abs(d[13*a])>2.4&&n.add(r(a));const h=new Uint8Array(i);for(let a=0;a<i;a++)h[a]=n.has(r(a));return h}function wi(d,t,e){const i=vi(d,t,e),s=ye(!1),r=ye(!0),n=new Float32Array(3*(i.length+4)),h=new Float32Array(5*i.length);for(let a=0;a<i.length;a++){if(!i[a])continue;const o=13*a,l=d[o+1];if(l<.5)continue;const c=d[o]<0?r:s,[,p,u,f,x,y,m]=c(l),v=Math.abs(d[o])-p,M=d[o+2]-u,_=Math.cos(x),g=Math.sin(x),w=v*g+M*_,b=-v*_+M*g;n[3*a]=w,n[3*a+1]=y,n[3*a+2]=at((b-.015)/(.46*f))*at((5.35-l)/.095)*at((l-.55)/.066);const E=c(l-.005),k=c(l+.005),R=5*a;h[R]=Math.atan2(w,b),h[R+1]=f,h[R+2]=y+(v*(k[1]-E[1])+M*(k[2]-E[2]))/(k[5]-E[5]),h[R+3]=m;const C=at((b/f+.32)/.88)*at((1.34-Math.abs(w)/f)/.72),W=at((l-1.31)/.33);h[R+4]=at((5.32-l)/.42)*at((l-.54)/.115)*(W+(1-W)*C)}return{seam:n,cut:h,arm:i,glove:gi(d,t,e,i)}}function _i({seam:d,glove:t}){const e=d.slice();for(let i=0;i<t.digit.length;i++){if(!t.digit[i])continue;const s=3*i;e[s]=t.seam[s],e[s+1]=t.seam[s+1],e[s+2]=t.seam[s+2]}return e}const j=new Ee(24,1,.1,80);let I=document.querySelector("canvas");const Fe=()=>[I.width,I.height];function Mi(d,t,e){const[i,s,r,n]=new Uint32Array(d,0,4),h=new Float32Array((i+4)*13),a=new Uint32Array(s+6);h.set(new Float32Array(d,16,i*13)),a.set(new Uint32Array(d,16+i*52));for(let l=0;l<4;l++){const c=(l%2?1:-1)*13,p=(l>1?1:-1)*13;h.set([c,Pt,p,0,1,0,c,Pt,p,0,1,0,-1],(i+l)*13)}a.set([i,i+1,i+2,i+1,i+2,i+3],s);const o=wi(h.subarray(0,i*13),a,n);return[h,a,a.length,r,n,new Uint32Array(t),o,Oe(e)]}async function zi([d,t,e,,,i,s,r],n){const h=await navigator.gpu?.requestAdapter();if(!h)throw Error("WebGPU unavailable");const a=await h.requestDevice();a.lost.then(n),a.onuncapturederror=A=>console.warn(A.error.message);const o=navigator.gpu.getPreferredCanvasFormat(),l=a.createShaderModule({code:mi}),c=[{arrayStride:52,attributes:[0,1,2,3,4].map(A=>({shaderLocation:A,offset:A*12,format:A===4?"float32":"float32x3"}))}],p={arrayStride:12,attributes:[{shaderLocation:5,offset:0,format:"float32x3"}]},u=4,[f,x]=await Promise.all([a.createRenderPipelineAsync({layout:"auto",vertex:{module:l,entryPoint:"vs",buffers:[...c,p]},fragment:{module:l,entryPoint:"fs",targets:[{format:o}]},multisample:{count:u},depthStencil:{format:"depth24plus",depthWriteEnabled:!0,depthCompare:"less"}}),a.createRenderPipelineAsync({layout:"auto",vertex:{module:l,entryPoint:"caster",buffers:c},depthStencil:{format:"depth16unorm",depthWriteEnabled:!0,depthCompare:"less"}})]),y=I.getContext("webgpu");y.configure({device:a,format:o,alphaMode:"premultiplied"});function m(A,L){const Z=a.createBuffer({size:A.byteLength,usage:L|GPUBufferUsage.COPY_DST});return a.queue.writeBuffer(Z,0,A),Z}const v=m(i,GPUBufferUsage.INDEX),M=m(s,GPUBufferUsage.VERTEX),_=m(Ae(),GPUBufferUsage.UNIFORM),g=a.createTexture({format:"depth16unorm",size:[...Ht,lt],usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),w=Array.from({length:lt},(A,L)=>g.createView({dimension:"2d",baseArrayLayer:L,arrayLayerCount:1})),b=a.createSampler({compare:"less-equal",minFilter:"linear",magFilter:"linear"}),E=m(d,GPUBufferUsage.VERTEX),k=m(t,GPUBufferUsage.INDEX),R=m(new Float32Array(32),GPUBufferUsage.UNIFORM),C={binding:1,resource:{buffer:_}},W=a.createTexture({format:"rgba8unorm",size:[et,et*2],usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),B=a.createTexture({format:"rgba16uint",size:[r.width,r.height],usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});a.queue.writeTexture({texture:B},r.pixels,{bytesPerRow:8*r.width},[r.width,r.height]);const $=a.createSampler({minFilter:"linear",magFilter:"linear"}),X=a.createBindGroup({layout:x.getBindGroupLayout(0),entries:[C]}),Y=a.createBindGroup({layout:f.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:R}},C,{binding:2,resource:g.createView()},{binding:3,resource:b},{binding:4,resource:W.createView()},{binding:5,resource:$},{binding:6,resource:B.createView()}]});let N,U,P=!0;return(A,L,Z)=>{if(L&&(a.queue.writeBuffer(E,0,L),a.queue.writeTexture({texture:W},Z,{bytesPerRow:4*et},[et,et*2]),P=!0),N?.width!==I.width||N?.height!==I.height){N?.destroy(),U?.destroy();const st={size:Fe(),sampleCount:u,usage:GPUTextureUsage.RENDER_ATTACHMENT};N=a.createTexture({...st,format:"depth24plus"}),U=a.createTexture({...st,format:o})}a.queue.writeBuffer(R,0,A);const it=a.createCommandEncoder();P&&(w.forEach((st,ut)=>{const mt=it.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:st,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}});mt.setPipeline(x),mt.setBindGroup(0,X),mt.setVertexBuffer(0,E),mt.setIndexBuffer(v,"uint32"),mt.drawIndexed(i.length,1,0,0,ut),mt.end()}),P=!1);const dt=y.getCurrentTexture().createView(),Q=it.beginRenderPass({colorAttachments:[{view:U.createView(),resolveTarget:dt,storeOp:"discard",loadOp:"clear",clearValue:[0,0,0,0]}],depthStencilAttachment:{view:N.createView(),depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});Q.setPipeline(f),Q.setVertexBuffer(1,M),Q.setBindGroup(0,Y),Q.setVertexBuffer(0,E),Q.setIndexBuffer(k,"uint32"),Q.drawIndexed(e),Q.end(),a.queue.submit([it.finish()])}}function ge([d,t,e,,,i,s,r]){const n=I.getContext("webgl2",{antialias:!0,preserveDrawingBuffer:!0});function h(g,w){const b=n.createProgram();for(const[E,k]of[[n.VERTEX_SHADER,g],[n.FRAGMENT_SHADER,w]]){const R=n.createShader(E);if(n.shaderSource(R,k),n.compileShader(R),!n.getShaderParameter(R,n.COMPILE_STATUS))throw Error(n.getShaderInfoLog(R));n.attachShader(b,R)}if(n.linkProgram(b),!n.getProgramParameter(b,n.LINK_STATUS))throw Error(n.getProgramInfoLog(b));return n.uniformBlockBinding(b,n.getUniformBlockIndex(b,"Studio"),0),b}const a=h(pi,fi),o=h(ui,`#version 300 es
void main(){}`),l=n.getUniformLocation(o,"layer");n.enable(n.DEPTH_TEST);for(const[g,w]of[[n.ARRAY_BUFFER,d],[n.ELEMENT_ARRAY_BUFFER,t],[n.UNIFORM_BUFFER,Ae()]])n.bindBuffer(g,n.createBuffer()),n.bufferData(g,w,n.STATIC_DRAW);n.bindBufferBase(n.UNIFORM_BUFFER,0,n.getParameter(n.UNIFORM_BUFFER_BINDING));for(let g=0;g<5;g++)n.enableVertexAttribArray(g),n.vertexAttribPointer(g,g===4?1:3,n.FLOAT,!1,52,g*12);const c=n.getParameter(n.ELEMENT_ARRAY_BUFFER_BINDING),p=n.getParameter(n.ARRAY_BUFFER_BINDING);n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,s,n.STATIC_DRAW),n.enableVertexAttribArray(5),n.vertexAttribPointer(5,3,n.FLOAT,!1,12,0),n.bindBuffer(n.ARRAY_BUFFER,p);const u=n.createBuffer();n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,u),n.bufferData(n.ELEMENT_ARRAY_BUFFER,i,n.STATIC_DRAW);const f=n.TEXTURE_2D_ARRAY,x=n.createTexture(),y=n.createFramebuffer();n.bindTexture(f,x),n.texStorage3D(f,1,n.DEPTH_COMPONENT16,...Ht,lt),n.texParameteri(f,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(f,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(f,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(f,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.texParameteri(f,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE);const m=n.createTexture();n.activeTexture(n.TEXTURE1),n.bindTexture(n.TEXTURE_2D,m),n.texStorage2D(n.TEXTURE_2D,1,n.RGBA8,et,2*et),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),n.useProgram(a),n.uniform1i(n.getUniformLocation(a,"floorMap"),1),n.activeTexture(n.TEXTURE2),n.bindTexture(n.TEXTURE_2D,n.createTexture()),n.texImage2D(n.TEXTURE_2D,0,n.RGBA16UI,r.width,r.height,0,n.RGBA_INTEGER,n.UNSIGNED_SHORT,r.pixels),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),n.uniform1i(n.getUniformLocation(a,"poreMap"),2),n.activeTexture(n.TEXTURE1);const[v,...M]=["m","eye","color","params","power"].map(g=>n.getUniformLocation(a,g));let _=!0;return(g,w,b)=>{if(w&&(n.bufferSubData(n.ARRAY_BUFFER,0,w),n.texSubImage2D(n.TEXTURE_2D,0,0,0,et,2*et,n.RGBA,n.UNSIGNED_BYTE,b),_=!0),_){n.bindFramebuffer(n.FRAMEBUFFER,y),n.drawBuffers([n.NONE]),n.readBuffer(n.NONE),n.viewport(0,0,...Ht),n.useProgram(o),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,u);for(let E=0;E<lt;E++)n.framebufferTextureLayer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,x,0,E),n.clear(n.DEPTH_BUFFER_BIT),n.uniform1i(l,E),n.drawElements(n.TRIANGLES,i.length,n.UNSIGNED_INT,0);n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,c),_=!1}n.useProgram(a),n.viewport(0,0,...Fe()),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),n.uniformMatrix4fv(v,!1,g.slice(0,16)),M.forEach((E,k)=>n.uniform4fv(E,g.slice(16+k*4,20+k*4))),n.drawElements(n.TRIANGLES,e,n.UNSIGNED_INT,0)}}async function Ei(){const d=Mi(...await Promise.all(["form","caster","pores"].map(async y=>{const m=await fetch("./"+y+".bin?v=9");if(!m.ok)throw Error("Mesh unavailable: "+y);return m.arrayBuffer()})));let t,e,i=0,s,r;const n=document.querySelector("#loading");n&&(I.style.visibility="hidden");const h=new Worker(new URL(""+new URL("worker-BOdiEAbL.js",import.meta.url).href,import.meta.url),{type:"module"}),a=document.querySelector("#status"),o=d[6],{arm:l,cut:c,seam:p,glove:u}=o;d[6]=_i(o);const f=new URLSearchParams(location.search).get("solver");h.postMessage({mode:f,proxy:d[5],mesh:[d[0].subarray(0,-52),d[1].subarray(0,-6),d[3],d[4],o]},[l,c,p,u.digit,u.uv,u.seam].map(y=>y.buffer)),h.onmessage=({data:y})=>{y.id===i&&(d[0].set(y.buffer),r=y.ground,t(e,y.buffer,r),I.style.visibility="visible",n&&(n.hidden=!0),a.dataset.backend={gpu:"GPU",cpu:"CPU",software:"软件模拟"}[y.backend],a.title={gpu:"WebGPU 计算着色器",cpu:"CPU 工作线程",software:"WebGPU 软件适配器"}[y.backend],a.textContent="已完成")},h.onerror=()=>{a.textContent="计算失败",n&&(n.textContent="布料计算失败，请刷新页面")};async function x(){await new Promise(m=>setTimeout(m,700));const y=I.cloneNode();I.replaceWith(y),I=y;try{t=ge(d)}catch{document.querySelector("#loading").hidden=!1,document.querySelector("#loading").textContent="图形设备已断开，请刷新页面";return}document.querySelector("#engine").textContent="WebGL 2",r&&t(e,d[0],r)}try{t=await zi(d,x)}catch(y){console.warn(y),t=ge(d),document.querySelector("#engine").textContent="WebGL 2"}return({angle:y,tilt:m,zoom:v,color:M,type:_,gloss:g,tension:w,height:b,cx:E,cz:k,gaps:R,baseZoom:C=v,panX:W=0,panY:B=0,studio:$=0,moving:X=!1,compact:Y=!1})=>{s!==_+"_"+w&&(s=_+"_"+w,delete a.dataset.backend,a.removeAttribute("title"),a.textContent="计算中…",h.postMessage({tension:w,type:_,id:++i}));const N=Math.sqrt(18e5/(I.clientWidth*I.clientHeight)),U=X?Math.min(1.15,N*.55):Math.min(2,N,Math.max(devicePixelRatio,1.5)),P=Math.round(I.clientWidth*U),A=Math.round(I.clientHeight*U);(I.width!==P||I.height!==A)&&(I.width=P,I.height=A),j.aspect=P/A;const L=Y&&C<1.5;L&&(b=1.42);const Z=L?44*Math.max(1,.43/j.aspect):(C<1.5&&A/U<550?53:47.9)*Math.max(1,.56/j.aspect)/C;j.zoom=v/C,j.setViewOffset(P,A,-W*U,-B*U,P,A),j.position.set(E+Z*Math.sin(y),b+m*Z,k+Z*Math.cos(y)),j.lookAt(E,b,k),j.updateMatrixWorld(),j.updateProjectionMatrix();const it=Math.max(1,U/devicePixelRatio);e=new Float32Array([...j.projectionMatrix.clone().multiply(j.matrixWorldInverse).elements,...j.position.toArray(),it,...M,1,_,g,X?0:1,R?1:0,...ni[$]]),r&&t(e)}}function Ti(d,t){const e=m=>document.querySelector(m),i=document.body,s=e("#sheet"),r=e("#camera-tools"),n=matchMedia("(max-width:760px), (max-width:1024px) and (max-height:560px) and (pointer:coarse)"),h=[...document.querySelectorAll("#dock button")];let a=null;function o(m){a=m;for(const v of h){const M=v===a;v.setAttribute("aria-expanded",M),document.getElementById(v.getAttribute("aria-controls")).classList.toggle("open",M)}s.classList.toggle("open",!!m),s.scrollTop=0}for(const m of h)m.onclick=()=>o(a===m?null:m);function l(){a?.focus({preventScroll:!0}),o(null)}e("#collapse").onclick=l;let c;s.addEventListener("pointerdown",m=>{!t.compact||!m.target.closest("h2")||m.target.closest("button")||(c={y:m.clientY,id:m.pointerId},s.setPointerCapture(m.pointerId))}),s.addEventListener("pointerup",m=>{c?.id===m.pointerId&&m.clientY-c.y>32&&l()}),s.addEventListener("lostpointercapture",()=>{c=null});function p(){t.compact=n.matches,i.classList.toggle("compact",t.compact),o(null),t.compact?(e("#quick").append(e("#spin"),e("#home")),e("#viewpoint").append(r)):(i.classList.remove("focus"),d.append(r),e("nav").prepend(e("#spin")),e(".zoom").append(e("#home")))}p(),n.addEventListener("change",p);function u(){i.classList.remove("focus"),document.fullscreenElement&&document.exitFullscreen().catch(()=>{})}function f(){if(document.fullscreenElement){u();return}t.compact&&i.classList.add("focus"),document.fullscreenEnabled&&d.requestFullscreen().catch(()=>{})}e("#full").onclick=e("#expand").onclick=f,e("#leave").onclick=u,document.addEventListener("fullscreenchange",()=>{document.fullscreenElement||i.classList.remove("focus")}),document.addEventListener("keydown",m=>{m.key==="Escape"&&(i.classList.contains("focus")?u():a&&l())});const x=e("#status"),y=e("#progress");new MutationObserver(()=>{y.hidden=!e("#loading").hidden||x.textContent==="已完成",y.textContent=y.hidden?"":x.textContent}).observe(x,{childList:!0})}const Ce=[{name:"油光莱卡",gloss:86,tension:72,panel:[1.16,.94],stretch:1.16,warp:1.66,bend:.31},{name:"哑光弹力布",gloss:9,tension:60,panel:[.95,1.06],stretch:.84,warp:1.83,bend:.43},{name:"丝光缎面",gloss:51,tension:47,panel:[1.03,.76],stretch:.98,warp:1.42,bend:.36},{name:"透气网布",gloss:16,tension:54,panel:[.83,.92],stretch:.68,warp:1.72,bend:.25},{name:"亮油乳胶",gloss:96,tension:67,panel:[1.08,1.08],stretch:1.08,warp:1,bend:.38}],T=d=>document.querySelector(d),At=d=>[...document.querySelectorAll(d)],Ai={cube:"M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10",down:"M6 9l6 6 6-6",exit:"M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6",light:"M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5",camera:"M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",shirt:"M14.5 4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M3 8l6 1v5L7 22m14-14-6 1v5l2 8M9 9h6",layers:"M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",reset:"M3 4v6h6M3 10a9 9 0 1 1 2 8",palette:"M12 3a9 9 0 1 0 0 18c4 0-1-6 4-6h2c6 0 3-12-6-12z M7 12h.5M10 8h.5M15 8h.5M17 11h.5",sliders:"M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",plus:"M5 12h14M12 5v14",minus:"M5 12h14",focus:"M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",full:"M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",spin:"M10 17c-5-.5-8-2.5-8-5 0-3 4-5 10-5s10 2 10 5c0 2-2 4-5 4.5M7 13l4 4-4 3"};At("[data-icon]").forEach(d=>d.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+Ai[d.dataset.icon]+'"/></svg>');const Ue=[["鸢尾蓝","#505bc7"],["曜石黑","#202229"],["银灰","#9096a0"],["珍珠白","#ebeced"],["烈焰红","#cf263d"],["松石绿","#078077"],["紫罗兰","#804ac8"]],Ie=[[0,.73,.45,1,.16,.022],[0,4.6,.42,2.75,.16,.02],[2.13,.82,1.57,6,.84,.16],[1.89,-6.23,.84,7.8,.55,.62]],z={studio:0};let Pe,St=0,zt=!1,$t,Xt,be;function Le(){clearTimeout(be),!Xt&&(Xt=requestAnimationFrame(()=>{Xt=0,O(!0),be=setTimeout(()=>{zt||O()},150)}))}const O=(d=!1)=>{Pe?.({...z,moving:d===!0})};function ct(d,t,e="active"){At(d).forEach((i,s)=>{i.classList.toggle(e,t===s),i.setAttribute("aria-pressed",t===s)})}function Kt(d){St=d;const[t,e,i,s,r,n]=Ie[d];Object.assign(z,{cx:t,height:e,cz:i,zoom:s,angle:r,tilt:n,baseZoom:s,panX:0,panY:0}),ct(".parts button",d,"selected"),ct(".view",0),Wt(),O()}function We(d){const{gloss:t,tension:e}=Ce[d];T("#sample").style.backgroundImage="url(./f"+d+".webp)",z.type=d,ct("#fabrics button",d);for(const[i,s]of Object.entries({gloss:t,tension:e})){const r=T("#"+i);r.value=s,r.oninput=n=>{z[i]=r.value/100,r.previousElementSibling.value=r.value+"%",r.style.setProperty("--v",r.value+"%"),n&&O()},r.oninput()}}function te(d,t,e){T("#chip").style.backgroundColor=e,ct("#colors>*",d),T("#colorname").textContent=t,z.color=e.slice(1).match(/../g).map(i=>parseInt(i,16)/255),O()}Ce.forEach(({name:d},t)=>{const e=document.createElement("button");e.textContent=d,e.style.backgroundImage="linear-gradient(transparent 35%,#080c16ba),url(./f"+t+".webp)",e.onclick=()=>{We(t),O()},T("#fabrics").append(e)});Ue.forEach(([d,t],e)=>{const i=document.createElement("button");i.title=d,i.style.background=t,i.onclick=()=>te(e,d,t),T("#colors").append(i)});T("#colors").insertAdjacentHTML("beforeend",'<span><input aria-label="自定义颜色" type="color" value="#505bc7"></span>');T("#colors input").oninput=d=>te(7,d.target.value.toUpperCase(),d.target.value);At(".parts button").forEach((d,t)=>d.onclick=()=>Kt(t));At(".view").forEach((d,t)=>d.onclick=()=>{Wt(),ct(".view",t),z.angle=t*Math.PI/2,z.tilt=St===3?.49:.02,O()});function Wt(){const d=zt;zt=!1,cancelAnimationFrame($t),T("#spin").classList.remove("active"),T("#spin").setAttribute("aria-pressed","false"),d&&O()}T("#spin").onclick=()=>{if(zt)return Wt();zt=!0,ct(".view",-1),T("#spin").classList.add("active"),T("#spin").setAttribute("aria-pressed","true");let d=performance.now();function t(e){z.angle+=(e-d)*52e-5,d=e,O(!0),$t=requestAnimationFrame(t)}$t=requestAnimationFrame(t)};T("#gap").onclick=()=>{z.gaps=!z.gaps,T("#scale").hidden=!z.gaps,T("#gap").textContent=z.gaps?"返回面料视图":"查看离体间隙",T("#gap").setAttribute("aria-pressed",z.gaps),O()};function De(d){z.studio=d,ct(".lighting button",d)}At(".lighting button").forEach((d,t)=>d.onclick=()=>{De(t),O()});T("#reset").onclick=()=>{De(0),z.gaps&&T("#gap").click(),We(0),te(0,...Ue[0])};T("#reset").click();Kt(0);T("#home").onclick=()=>Kt(St);const G=T("#stage");Ti(G,z);function Dt(d,t=[0,0],e=t){const i=z.zoom;z.zoom=Math.max(Ie[St][3]*.8,Math.min(22,i*d));const s=z.zoom/i;z.panX=e[0]-(t[0]-z.panX)*s,z.panY=e[1]-(t[1]-z.panY)*s,Le()}T("#plus").onclick=()=>Dt(1.15);T("#minus").onclick=()=>Dt(1/1.15);function ee(d){const t=G.getBoundingClientRect();return[d.clientX-t.left-t.width/2,d.clientY-t.top-t.height/2]}G.onwheel=d=>{d.preventDefault(),Dt(Math.exp(-d.deltaY*.001),ee(d))};const ot=new Map;function ve(){const[[d,t],[e,i]]=ot.values();return{center:[(d+e)/2,(t+i)/2],span:Math.max(5,Math.hypot(d-e,t-i))}}G.onpointerdown=d=>{d.target.tagName!=="CANVAS"||ot.size>=2||(G.setPointerCapture(d.pointerId),Wt(),ot.set(d.pointerId,ee(d)))};G.onpointermove=d=>{if(!ot.has(d.pointerId))return;const t=ot.get(d.pointerId),e=ee(d),i=ot.size===2?ve():null;if(ot.set(d.pointerId,e),i){const s=ve();Dt(s.span/i.span,i.center,s.center);return}ct(".view",-1),z.angle-=(e[0]-t[0])*.009,z.tilt=Math.max(-.75,Math.min(1.15,z.tilt+(e[1]-t[1])*.005)),Le()};G.onpointerup=G.onpointercancel=G.onlostpointercapture=d=>ot.delete(d.pointerId);T("#save").onclick=()=>{O();const d=T("canvas"),t=document.createElement("canvas");t.width=d.width,t.height=d.height;const e=t.getContext("2d");e.fillStyle="#fcfcfd",e.fillRect(0,0,t.width,t.height),e.drawImage(d,0,0);const i=document.createElement("a");i.href=t.toDataURL(),i.download="FIBRA.png",i.click()};try{Pe=await Ei(),O(),T("#loading").textContent="正在计算布料形状…";let d=0,t=0;new ResizeObserver(()=>{const e=G.clientWidth,i=G.clientHeight;if(!e||!i)return;const s=z.compact&&St===0?.43:.56;if(d){const r=Math.min(i,e/s)/Math.min(t,d/s);z.panX*=r,z.panY*=r}d=e,t=i,O()}).observe(G)}catch(d){console.error(d),T("#loading").textContent="无法初始化 3D 渲染，请启用硬件加速"}
