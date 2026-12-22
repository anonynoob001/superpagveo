/*__QR_LOCAL__ qrcode-generator (MIT) — QR gerado no navegador, sem depender do api.qrserver.com */
var qrcode=function(){function i(t,r){function a(t,r){g=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(l=4*u+17),e(0,0),e(l-7,0),e(0,l-7),i(),o(),v(t,r),7<=u&&h(t),null==n&&(n=w(u,f,c)),d(n,r)}var u=t,f=y[r],g=null,l=0,n=null,c=[],s={},e=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||l<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||l<=r+n||(g[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},o=function(){for(var t=8;t<l-8;t+=1)null==g[t][6]&&(g[t][6]=t%2==0);for(var r=8;r<l-8;r+=1)null==g[6][r]&&(g[6][r]=r%2==0)},i=function(){for(var t=B.getPatternPosition(u),r=0;r<t.length;r+=1)for(var e=0;e<t.length;e+=1){var n=t[r],o=t[e];if(null==g[n][o])for(var i=-2;i<=2;i+=1)for(var a=-2;a<=2;a+=1)g[n+i][o+a]=-2==i||2==i||-2==a||2==a||0==i&&0==a}},h=function(t){for(var r=B.getBCHTypeNumber(u),e=0;e<18;e+=1){var n=!t&&1==(r>>e&1);g[Math.floor(e/3)][e%3+l-8-3]=n}for(e=0;e<18;e+=1){n=!t&&1==(r>>e&1);g[e%3+l-8-3][Math.floor(e/3)]=n}},v=function(t,r){for(var e=f<<3|r,n=B.getBCHTypeInfo(e),o=0;o<15;o+=1){var i=!t&&1==(n>>o&1);o<6?g[o][8]=i:o<8?g[o+1][8]=i:g[l-15+o][8]=i}for(o=0;o<15;o+=1){i=!t&&1==(n>>o&1);o<8?g[8][l-o-1]=i:o<9?g[8][15-o-1+1]=i:g[8][15-o-1]=i}g[l-8][8]=!t},d=function(t,r){for(var e=-1,n=l-1,o=7,i=0,a=B.getMaskFunction(r),u=l-1;0<u;u-=2)for(6==u&&(u-=1);;){for(var f=0;f<2;f+=1)if(null==g[n][u-f]){var c=!1;i<t.length&&(c=1==(t[i]>>>o&1)),a(n,u-f)&&(c=!c),g[n][u-f]=c,-1==(o-=1)&&(i+=1,o=7)}if((n+=e)<0||l<=n){n-=e,e=-e;break}}},w=function(t,r,e){for(var n=b.getRSBlocks(t,r),o=M(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=C(i[u],l.getLength()-1).mod(l);a[u]=new Array(l.getLength()-1);for(g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=0<=s?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};s.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=x(t);break;case"Alphanumeric":e=m(t);break;case"Byte":e=L(t);break;case"Kanji":e=D(t);break;default:throw"mode:"+r}c.push(e),n=null},s.isDark=function(t,r){if(t<0||l<=t||r<0||l<=r)throw t+","+r;return g[t][r]},s.getModuleCount=function(){return l},s.make=function(){if(u<1){for(var t=1;t<40;t++){for(var r=b.getRSBlocks(t,f),e=M(),n=0;n<c.length;n++){var o=c[n];e.put(o.getMode(),4),e.put(o.getLength(),B.getLengthInBits(o.getMode(),t)),o.write(e)}var i=0;for(n=0;n<r.length;n++)i+=r[n].dataCount;if(e.getLengthInBits()<=8*i)break}u=t}a(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){a(!0,e);var n=B.getLostPoint(s);(0==e||n<t)&&(t=n,r=e)}return r}())},s.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<s.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<s.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=s.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},s.createSvgTag=function(t,r,e,n){var o={};"object"==typeof t&&(t=(o=t).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,f,c=s.getModuleCount()*t+2*r,g="";for(f="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",g+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',g+=o.scalable?"":' width="'+c+'px" height="'+c+'px"',g+=' viewBox="0 0 '+c+" "+c+'" ',g+=' preserveAspectRatio="xMinYMin meet"',g+=n.text||e.text?' role="img" aria-labelledby="'+p([n.id,e.id].join(" ").trim())+'"':"",g+=">",g+=n.text?'<title id="'+p(n.id)+'">'+p(n.text)+"</title>":"",g+=e.text?'<description id="'+p(e.id)+'">'+p(e.text)+"</description>":"",g+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',g+='<path d="',a=0;a<s.getModuleCount();a+=1)for(u=a*t+r,i=0;i<s.getModuleCount();i+=1)s.isDark(a,i)&&(g+="M"+(i*t+r)+","+u+f);return g+='" stroke="transparent" fill="black"/>',g+="</svg>"},s.createDataURL=function(o,t){o=o||2,t=void 0===t?4*o:t;var r=s.getModuleCount()*o+2*t,i=t,a=r-t;return I(r,r,function(t,r){if(i<=t&&t<a&&i<=r&&r<a){var e=Math.floor((t-i)/o),n=Math.floor((r-i)/o);return s.isDark(n,e)?0:1}return 1})},s.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=s.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=s.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=p(e),o+='"'),o+="/>"};var p=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return s.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*s.getModuleCount()+2*t,u=t,f=a-t,c={"██":"█","█ ":"▀"," █":"▄","  ":" "},g={"██":"▀","█ ":"▀"," █":" ","  ":" "},l="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<f&&u<=r&&r<f&&s.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<f&&u<=r+1&&r+1<f&&s.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",l+=t<1&&f<=r+1?g[i]:c[i];l+="\n"}return a%2&&0<t?l.substring(0,l.length-a-1)+Array(1+a).join("▀"):l.substring(0,l.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=s.getModuleCount()*t+2*r,u=r,f=a-r,c=Array(t+1).join("██"),g=Array(t+1).join("  "),l="",h="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),h="",n=0;n<a;n+=1)i=1,u<=n&&n<f&&u<=e&&e<f&&s.isDark(o,Math.floor((n-u)/t))&&(i=0),h+=i?c:g;for(o=0;o<t;o+=1)l+=h+"\n"}return l.substring(0,l.length-1)},s.renderTo2dContext=function(t,r){r=r||2;for(var e=s.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=s.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},s}i.stringToBytes=(i.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,i.createStringToBytes=function(u,f){var i=function(){function t(){var t=r.read();if(-1==t)throw"eof";return t}for(var r=S(u),e=0,n={};;){var o=r.read();if(-1==o)break;var i=t(),a=t()<<8|t();n[String.fromCharCode(o<<8|i)]=a,e+=1}if(e!=f)throw e+" != "+f;return n}(),a="?".charCodeAt(0);return function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);if(n<128)r.push(n);else{var o=i[t.charAt(e)];"number"==typeof o?(255&o)==o?r.push(o):(r.push(o>>>8),r.push(255&o)):r.push(a)}}return r}};var r,t,a=1,u=2,o=4,f=8,y={L:1,M:0,Q:3,H:2},e=0,n=1,c=2,g=3,l=4,h=5,s=6,v=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],(t={}).getBCHTypeInfo=function(t){for(var r=t<<10;0<=d(r)-d(1335);)r^=1335<<d(r)-d(1335);return 21522^(t<<10|r)},t.getBCHTypeNumber=function(t){for(var r=t<<12;0<=d(r)-d(7973);)r^=7973<<d(r)-d(7973);return t<<12|r},t.getPatternPosition=function(t){return r[t-1]},t.getMaskFunction=function(t){switch(t){case e:return function(t,r){return(t+r)%2==0};case n:return function(t,r){return t%2==0};case c:return function(t,r){return r%3==0};case g:return function(t,r){return(t+r)%3==0};case l:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case h:return function(t,r){return t*r%2+t*r%3==0};case s:return function(t,r){return(t*r%2+t*r%3)%2==0};case v:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},t.getErrorCorrectPolynomial=function(t){for(var r=C([1],0),e=0;e<t;e+=1)r=r.multiply(C([1,w.gexp(e)],0));return r},t.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case o:case f:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case o:return 16;case f:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case o:return 16;case f:return 12;default:throw"mode:"+t}}},t.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);5<i&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},t);function d(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r}var w=function(){for(var r=new Array(256),e=new Array(256),t=0;t<8;t+=1)r[t]=1<<t;for(t=8;t<256;t+=1)r[t]=r[t-4]^r[t-5]^r[t-6]^r[t-8];for(t=0;t<255;t+=1)e[r[t]]=t;var n={glog:function(t){if(t<1)throw"glog("+t+")";return e[t]},gexp:function(t){for(;t<0;)t+=255;for(;256<=t;)t-=255;return r[t]}};return n}();function C(n,o){if(void 0===n.length)throw n.length+"/"+o;var r=function(){for(var t=0;t<n.length&&0==n[t];)t+=1;for(var r=new Array(n.length-t+o),e=0;e<n.length-t;e+=1)r[e]=n[e+t];return r}(),i={getAt:function(t){return r[t]},getLength:function(){return r.length},multiply:function(t){for(var r=new Array(i.getLength()+t.getLength()-1),e=0;e<i.getLength();e+=1)for(var n=0;n<t.getLength();n+=1)r[e+n]^=w.gexp(w.glog(i.getAt(e))+w.glog(t.getAt(n)));return C(r,0)},mod:function(t){if(i.getLength()-t.getLength()<0)return i;for(var r=w.glog(i.getAt(0))-w.glog(t.getAt(0)),e=new Array(i.getLength()),n=0;n<i.getLength();n+=1)e[n]=i.getAt(n);for(n=0;n<t.getLength();n+=1)e[n]^=w.gexp(w.glog(t.getAt(n))+r);return C(e,0).mod(t)}};return i}function p(){var e=[],o={writeByte:function(t){e.push(255&t)},writeShort:function(t){o.writeByte(t),o.writeByte(t>>>8)},writeBytes:function(t,r,e){r=r||0,e=e||t.length;for(var n=0;n<e;n+=1)o.writeByte(t[n+r])},writeString:function(t){for(var r=0;r<t.length;r+=1)o.writeByte(t.charCodeAt(r))},toByteArray:function(){return e},toString:function(){var t="";t+="[";for(var r=0;r<e.length;r+=1)0<r&&(t+=","),t+=e[r];return t+="]"}};return o}var k,A,b=(k=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],(A={}).getRSBlocks=function(t,r){var e=function(t,r){switch(r){case y.L:return k[4*(t-1)+0];case y.M:return k[4*(t-1)+1];case y.Q:return k[4*(t-1)+2];case y.H:return k[4*(t-1)+3];default:return}}(t,r);if(void 0===e)throw"bad rs block @ typeNumber:"+t+"/errorCorrectionLevel:"+r;for(var n,o,i=e.length/3,a=[],u=0;u<i;u+=1)for(var f=e[3*u+0],c=e[3*u+1],g=e[3*u+2],l=0;l<f;l+=1)a.push((n=g,o=void 0,(o={}).totalCount=c,o.dataCount=n,o));return a},A),M=function(){var e=[],n=0,o={getBuffer:function(){return e},getAt:function(t){var r=Math.floor(t/8);return 1==(e[r]>>>7-t%8&1)},put:function(t,r){for(var e=0;e<r;e+=1)o.putBit(1==(t>>>r-e-1&1))},getLengthInBits:function(){return n},putBit:function(t){var r=Math.floor(n/8);e.length<=r&&e.push(0),t&&(e[r]|=128>>>n%8),n+=1}};return o},x=function(t){var r=a,n=t,e={getMode:function(){return r},getLength:function(t){return n.length},write:function(t){for(var r=n,e=0;e+2<r.length;)t.put(o(r.substring(e,e+3)),10),e+=3;e<r.length&&(r.length-e==1?t.put(o(r.substring(e,e+1)),4):r.length-e==2&&t.put(o(r.substring(e,e+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return e},m=function(t){var r=u,n=t,e={getMode:function(){return r},getLength:function(t){return n.length},write:function(t){for(var r=n,e=0;e+1<r.length;)t.put(45*o(r.charAt(e))+o(r.charAt(e+1)),11),e+=2;e<r.length&&t.put(o(r.charAt(e)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return e},L=function(t){var r=o,e=i.stringToBytes(t),n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=0;r<e.length;r+=1)t.put(e[r],8)}};return n},D=function(t){var r=f,e=i.stringToBytesFuncs.SJIS;if(!e)throw"sjis not supported.";!function(){var t=e("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=e(t),n={getMode:function(){return r},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return n},S=function(t){var e=t,n=0,o=0,i=0,r={read:function(){for(;i<8;){if(n>=e.length){if(0==i)return-1;throw"unexpected end of file./"+i}var t=e.charAt(n);if(n+=1,"="==t)return i=0,-1;t.match(/^\s$/)||(o=o<<6|a(t.charCodeAt(0)),i+=6)}var r=o>>>i-8&255;return i-=8,r}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return r},I=function(t,r,e){for(var n=function(t,r){var n=t,o=r,l=new Array(t*r),e={setPixel:function(t,r,e){l[r*n+t]=e},write:function(t){t.writeString("GIF87a"),t.writeShort(n),t.writeShort(o),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(n),t.writeShort(o),t.writeByte(0);var r=i(2);t.writeByte(2);for(var e=0;255<r.length-e;)t.writeByte(255),t.writeBytes(r,e,255),e+=255;t.writeByte(r.length-e),t.writeBytes(r,e,r.length-e),t.writeByte(0),t.writeString(";")}},i=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,o=h(),i=0;i<r;i+=1)o.add(String.fromCharCode(i));o.add(String.fromCharCode(r)),o.add(String.fromCharCode(e));var a=p(),u=function(t){var e=t,n=0,o=0,r={write:function(t,r){if(t>>>r!=0)throw"length over";for(;8<=n+r;)e.writeByte(255&(t<<n|o)),r-=8-n,t>>>=8-n,n=o=0;o|=t<<n,n+=r},flush:function(){0<n&&e.writeByte(o)}};return r}(a);u.write(r,n);var f=0,c=String.fromCharCode(l[f]);for(f+=1;f<l.length;){var g=String.fromCharCode(l[f]);f+=1,o.contains(c+g)?c+=g:(u.write(o.indexOf(c),n),o.size()<4095&&(o.size()==1<<n&&(n+=1),o.add(c+g)),c=g)}return u.write(o.indexOf(c),n),u.write(e,n),u.flush(),a.toByteArray()},h=function(){var r={},e=0,n={add:function(t){if(n.contains(t))throw"dup key:"+t;r[t]=e,e+=1},size:function(){return e},indexOf:function(t){return r[t]},contains:function(t){return void 0!==r[t]}};return n};return e}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=p();n.write(a);for(var u=function(){function e(t){a+=String.fromCharCode(r(63&t))}var n=0,o=0,i=0,a="",t={},r=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return t.writeByte=function(t){for(n=n<<8|255&t,o+=8,i+=1;6<=o;)e(n>>>o-6),o-=6},t.flush=function(){if(0<o&&(e(n<<6-o),o=n=0),i%3!=0)for(var t=3-i%3,r=0;r<t;r+=1)a+="="},t.toString=function(){return a},t}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return i}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||57344<=n?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});

var PIX_PRODUCTS = {
  seguro: { price: 27.39, name: "Bolas de Natal Personalizadas" },
  up1:  { price: 24.82, name: "Touca de Papai Noel" },
  up2:  { price: 23.91, name: "Meias Natalinas Divertidas" },
  up3:  { price: 20.37, name: "Mini Pisca-Pisca de LED" },
  up4:  { price: 21.47, name: "Kit de Adesivos Natalinos para Janelas" },
  up5:  { price: 22.39, name: "Kit de Laços e Enfeites para Árvore" },
  up6:  { price: 23.61, name: "Vídeo Personalizado do Papai Noel" },
  up7:  { price: 24.73, name: "Carta Personalizada do Papai Noel" },
  up8:  { price: 21.86, name: "E-book com 100 Receitas para Ceia de Natal" },
  up9:  { price: 20.58, name: "Ensaio Fotográfico Natalino com IA" },
  up10: { price: 23.27, name: "Pack de Brincadeiras para a Noite de Natal" },
  up11: { price: 24.39, name: "Kit de Atividades Natalinas Infantis" },
  up12: { price: 31.92, name: "Pack de Artes Natalinas Editáveis no Canva" },

  // ── DOWNSELL ──
  seguro_ds: { price: 11.82, name: "Kit de Fitas e Ganchos para Enfeites" },
  up1_ds:  { price: 12.90, name: "Tiara Natalina de Rena" },
  up2_ds:  { price: 12.90, name: "Pantufas Natalinas" },
  up3_ds:  { price: 14.90, name: "Mini Estrela Iluminada para Árvore" },
  up4_ds:  { price: 9.90,  name: "Adesivos Decorativos de Flocos de Neve" },
  up5_ds:  { price: 12.90, name: "Kit de Mini Presentes Decorativos" },
  up6_ds:  { price: 9.90,  name: "Certificado personalizado do Papai Noel" },
  up7_ds:  { price: 12.90, name: "Áudio Personalizado do Papai Noel" },
  up8_ds:  { price: 9.90,  name: "E-book de Sobremesas de Natal" },
  up9_ds:  { price: 9.90,  name: "Cartão de Natal com foto da família" },
  up10_ds: { price: 9.90,  name: "Kit de Bingo Natalino" },
  up11_ds: { price: 12.90, name: "Livro de Histórias Natalinas Infantis" },
  up12_ds: { price: 14.90, name: "Downsell UP12 - Pack de Artes Natalinas Editáveis no Canva" },
};

// ─── helpers de rastreamento avançado ───
// event_id único p/ deduplicação browser↔CAPI (mesmo id nos dois canais → Meta não conta dobrado)
function genEventId(prefix) { return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10); }
// fbq carrega async; espera ele existir antes de disparar (cap ~10s)
function _waitFbq(cb, tries) {
  tries = tries || 0;
  if (typeof fbq === 'function') { cb(); return; }
  if (tries > 40) return;
  setTimeout(function() { _waitFbq(cb, tries + 1); }, 250);
}
function _sha256Hex(s) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode((s || '').toLowerCase().trim()))
    .then(function(b) { return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0');}).join(''); });
}
// telefone padrão Meta: só dígitos com DDI 55 na frente
function _phoneBR(p) { var d = (p || '').replace(/\D/g, ''); if (!d) return ''; if (d.length <= 11 && d.indexOf('55') !== 0) d = '55' + d; return d; }

// ViewContent automático — detecta o upsell pela URL e dispara ao carregar a página
(function() {
  var m = window.location.pathname.match(/\/(up\d+)(?:\/|$)/);
  if (!m) return;
  var prod = PIX_PRODUCTS[m[1]];
  if (!prod) return;
  _waitFbq(function() {
    fbq('track', 'ViewContent', { content_name: prod.name, value: prod.price, currency: 'BRL', content_category: 'Taxa SuperSim' });
  });
})();

// external_id persistente — mesmo id usado no topo do funil (costura jornada anônima→identificada)
function _persistEid() {
  try {
    var v = localStorage.getItem('_extid');
    if (!v) { v = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); localStorage.setItem('_extid', v); }
    return v;
  } catch (e) { return ''; }
}

// Advanced Matching MAXIMIZADO — reinit fbq com email+telefone+nome+sobrenome+cpf+id persistente
(function() {
  var nome = '', cpf = '', email = '', phone = '';
  try {
    nome  = localStorage.getItem('nome') || '';
    cpf   = (localStorage.getItem('cpf') || '').replace(/\D/g, '');
    email = (localStorage.getItem('email') || '').trim();
    phone = _phoneBR(localStorage.getItem('telefone') || localStorage.getItem('telephone') || '');
  } catch (e) {}
  var eid   = _persistEid();
  if (!window.crypto || !crypto.subtle) return;
  _waitFbq(function() {
    (async function() {
      try {
        var parts = nome.trim().split(' ');
        var ud = {};
        if (email) ud.em = await _sha256Hex(email);
        if (phone) ud.ph = await _sha256Hex(phone);
        var ext = [];
        if (cpf) ext.push(await _sha256Hex(cpf));
        if (eid) ext.push(await _sha256Hex(eid));
        if (ext.length) ud.external_id = ext;
        if (parts[0]) ud.fn = await _sha256Hex(parts[0]);
        if (parts.length > 1) ud.ln = await _sha256Hex(parts[parts.length - 1]);
        fbq('init', '4640541149524307', ud);
      } catch(e) {}
    })();
  });
})();

// Captura UTMs da URL e salva no sessionStorage E no localStorage (durável até os upsells)
(function () {
  var p = new URLSearchParams(window.location.search);
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'src', 'sck', 'fbclid', 'tk_id', 'gclid', 'gbraid', 'wbraid', 'ttclid', 'tblci', 'tbclid', 'twclid', 'epik', 'click_id'];
  var fresh = {};
  keys.forEach(function(k) { var v = p.get(k); if (v) fresh[k] = v; });
  if (Object.keys(fresh).length) {
    try { sessionStorage.setItem('_utms', JSON.stringify(fresh)); } catch (e) {}
    // localStorage sobrevive a TODA a navegação do funil (sessionStorage pode se perder em in-app browser)
    try {
      var prev = JSON.parse(localStorage.getItem('_utms') || '{}');
      localStorage.setItem('_utms', JSON.stringify(Object.assign(prev, fresh)));
    } catch (e) { try { localStorage.setItem('_utms', JSON.stringify(fresh)); } catch (e2) {} }
  }
  if (fresh.fbclid) {
    try { sessionStorage.setItem('_fbclid', fresh.fbclid); } catch (e) {}
    try { localStorage.setItem('fbclid', fresh.fbclid); } catch (e) {}
  }
})();

function _getFbCookies() {
  function ck(n) { var m = document.cookie.match('(^|;)\\s*' + n + '\\s*=\\s*([^;]+)'); return m ? m.pop() : null; }
  var fbp = ck('_fbp');
  var fbc = ck('_fbc');
  // Fallback: build fbc from fbclid stored in sessionStorage (in-app browsers sem cookie)
  if (!fbc) {
    var cl = sessionStorage.getItem('_fbclid');
    if (cl) fbc = 'fb.1.' + Date.now() + '.' + cl;
  }
  return { fbp: fbp, fbc: fbc };
}

function _getTrackouVisit() {
  try {
    var raw = localStorage.getItem('trackou_visit');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf('trackou_visit_') === 0) {
        var v = JSON.parse(localStorage.getItem(k) || 'null');
        if (v && typeof v === 'object') return v;
      }
    }
  } catch (e) {}
  return null;
}

function getUtms() {
  var stored = {}, durable = {};
  try { stored = JSON.parse(sessionStorage.getItem('_utms') || '{}'); } catch(e) {}
  try { durable = JSON.parse(localStorage.getItem('_utms') || '{}'); } catch(e) {}
  var currentUrl = new URLSearchParams(window.location.search);
  var tkVisit = _getTrackouVisit();
  var tkParams = (tkVisit && tkVisit.p && typeof tkVisit.p === 'object') ? tkVisit.p : {};
  function ck(name) {
    var m = document.cookie.match('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)');
    return m ? decodeURIComponent(m.pop()) : null;
  }
  var fromCookie = {
    src:          ck('src')          || ck('utmify_src'),
    sck:          ck('sck')          || ck('utmify_sck'),
    utm_source:   ck('utm_source')   || ck('utmify_utm_source'),
    utm_medium:   ck('utm_medium')   || ck('utmify_utm_medium'),
    utm_campaign: ck('utm_campaign') || ck('utmify_utm_campaign'),
    utm_term:     ck('utm_term')     || ck('utmify_utm_term'),
    utm_content:  ck('utm_content')  || ck('utmify_utm_content'),
    utm_id:       ck('utm_id')       || ck('utmify_utm_id'),
    fbclid:       ck('fbclid')       || ck('utmify_fbclid'),
    ttp:          ck('_ttp'),
  };
  var merged = {};
  ['src','sck','utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_id','gclid','gbraid','wbraid','ttclid','tblci','tbclid','twclid','epik','click_id'].forEach(function(k) {
    merged[k] = currentUrl.get(k) || stored[k] || durable[k] || tkParams[k] || fromCookie[k] || null;
  });
  var storedFbclid = null;
  try { storedFbclid = sessionStorage.getItem('_fbclid') || localStorage.getItem('fbclid'); } catch (e) {}
  merged.fbclid = currentUrl.get('fbclid') || stored.fbclid || durable.fbclid || tkParams.fbclid || storedFbclid || fromCookie.fbclid || null;
  merged.tk_id = currentUrl.get('tk_id') || stored.tk_id || durable.tk_id || (tkVisit && tkVisit.id) || null;
  merged.ttp = fromCookie.ttp || null;
  return merged;
}

var PIX_MESSAGES = {
  seguro: { emoji: '🛡️', titulo: 'Contrate o Seguro e libere seu crédito!', sub: 'O Seguro Prestamista é obrigatório para liberar o valor com segurança na sua conta. Pague a taxa única e o crédito é liberado via Pix.' },
  up1:  { emoji: '🏦', titulo: 'Pague o IOF e libere seu crédito!',         sub: 'O Imposto sobre Operações Financeiras é obrigatório pelo Banco Central para autorizar a liberação do valor na sua conta.' },
  up2:  { emoji: '✅', titulo: 'Última verificação de IOF.',                 sub: 'Confirme o pagamento da taxa e o processo de liberação do seu crédito será concluído em minutos.' },
  up3:  { emoji: '🛡️', titulo: 'Seguro Ativo = Empréstimo Garantido',        sub: 'O Seguro Prestamista protege seu contrato e garante que o valor seja liberado com segurança para sua conta.' },
  up4:  { emoji: '🧾', titulo: 'Emita sua Nota Fiscal agora!',               sub: 'A TENF é necessária para formalizar a operação com o Banco Central. Pague e avance para a etapa final.' },
  up5:  { emoji: '⚡', titulo: 'Ative sua conta e receba hoje!',             sub: 'Com a conta ativada, seu crédito será depositado em até 5 minutos. Você está a apenas um passo!' },
  up6:  { emoji: '📝', titulo: 'Registre seu contrato em cartório',          sub: 'O Registro do Contrato garante a validade legal do seu empréstimo. Etapa obrigatória para liberação.' },
  up7:  { emoji: '💰', titulo: 'Libere mais R$ 20.000 agora!',               sub: 'Você foi pré-aprovado para um limite adicional. Pague a taxa agora e o valor extra é liberado imediatamente.' },
  up8:  { emoji: '🔄', titulo: 'Seu crédito ainda está disponível!',         sub: 'Houve uma instabilidade no pagamento anterior. Seu limite ainda está reservado — tente novamente agora.' },
  up9:  { emoji: '📱', titulo: 'Acesso ao App SuperSim',                    sub: 'Com o aplicativo você acompanha seu empréstimo, parcelas e extratos em tempo real direto do celular.' },
  up10: { emoji: '📋', titulo: 'Última etapa! Pague a TAC.',                 sub: 'A Taxa de Abertura de Crédito cobre os custos operacionais. Após o pagamento, o valor é liberado na sua conta.' },
  up11: { emoji: '👨‍💼', titulo: 'Nossos especialistas estão prontos!',        sub: 'A Taxa de Consultoria Financeira viabiliza a análise personalizada do seu perfil. Último passo antes da liberação.' },
  up12: { emoji: '🎯', titulo: 'Quase lá! Última taxa.',                     sub: 'A Taxa de Processamento Administrativo garante a transferência segura do valor para sua conta. Etapa final!' },
};

function _pixEnsureModal() {
  var existing = document.getElementById('pix-modal');
  if (existing) return existing;
  if (!document.body) return null;

  if (!document.getElementById('pix-modal-style')) {
    var style = document.createElement('style');
    style.id = 'pix-modal-style';
    style.textContent = [
      '@keyframes pixSpin{to{transform:rotate(360deg)}}',
      '@keyframes pixPulse{0%,100%{opacity:1}50%{opacity:0.25}}',
      '@keyframes pixFadeIn{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}',
      '@keyframes pixCheckIn{from{transform:scale(0) rotate(-20deg);opacity:0}to{transform:scale(1) rotate(0deg);opacity:1}}',
      '@keyframes pixBarLoop{0%{left:-40%;width:40%}60%{left:50%;width:50%}100%{left:110%;width:40%}}',
      '@keyframes pixSlideUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}',
      '@keyframes pixGlow{0%,100%{box-shadow:0 0 0 0 rgba(210,118,10,0.3)}50%{box-shadow:0 0 0 8px rgba(210,118,10,0)}}',
      '#pix-modal *{box-sizing:border-box;-webkit-font-smoothing:antialiased;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}',
      '#pix-modal-card{animation:pixFadeIn 0.38s cubic-bezier(.22,.68,0,1.15) forwards;}',
      '#pix-copy-btn{transition:transform 0.12s,background 0.2s;}',
      '#pix-copy-btn:active{transform:scale(0.95);}',
      '#pix-qr-wrap{animation:pixGlow 2.5s ease-in-out infinite;}',
    ].join('');
    document.head.appendChild(style);
  }

  var el = document.createElement('div');
  el.id = 'pix-modal';
  el.style.cssText = 'display:none;position:fixed;z-index:99999;inset:0;background:rgba(20,15,10,0.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);align-items:center;justify-content:center;padding:10px;';

  el.innerHTML = [
    '<div id="pix-modal-card" style="background:#fff;border-radius:26px;width:100%;max-width:430px;box-shadow:0 40px 100px rgba(0,0,0,0.45),0 0 0 1px rgba(0,0,0,0.05);overflow:hidden;max-height:97vh;overflow-y:auto;">',

      /* ─── HEADER ─── */
      '<div style="background:linear-gradient(140deg,#241811 0%,#7c4a08 45%,#D2760A 100%);padding:18px 22px 16px;position:relative;overflow:hidden;">',
        /* decoração */
        '<div style="position:absolute;top:-40px;right:-40px;width:140px;height:140px;background:rgba(255,255,255,0.05);border-radius:50%;pointer-events:none;"></div>',
        '<div style="position:absolute;bottom:-25px;left:80px;width:90px;height:90px;background:rgba(255,255,255,0.03);border-radius:50%;pointer-events:none;"></div>',
        /* linha 1 — logo + timer */
        '<div style="display:flex;align-items:center;justify-content:space-between;position:relative;margin-bottom:10px;">',
          '<div style="display:flex;align-items:center;gap:9px;">',
            '<div style="width:34px;height:34px;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">',
              '<svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path fill="#fff" d="m15.45 16.52-3.01-3.01c-.17-.17-.45-.17-.62 0L8.8 16.53c-.34.34-.87.89-2.64.89l3.71 3.7a3 3 0 0 0 4.24 0l3.72-3.71c-.91 0-1.67-.18-2.38-.89M8.8 7.47l3.02 3.02c.17.17.45.17.62 0l2.99-2.99c.71-.74 1.52-.91 2.43-.91l-3.72-3.71a3 3 0 0 0-4.24 0l-3.71 3.7c1.76 0 2.3.58 2.61.89"/><path fill="#fff" d="m21.11 9.85-2.25-2.26H17.6c-.54 0-1.08.22-1.45.61l-3 3c-.56.56-1.48.56-2.04 0L8.09 8.17c-.38-.38-.9-.6-1.45-.6H5.17l-2.29 2.3a3 3 0 0 0 0 4.24l2.29 2.3h1.48c.54 0 1.06-.22 1.45-.6l3.02-3.02c.56-.56 1.48-.56 2.04 0l3.01 3.01c.38.38.9.6 1.45.6h1.26l2.25-2.26a3.04 3.04 0 0 0-.02-4.29"/></svg>',
            '</div>',
            '<div>',
              '<div style="color:#fff;font-weight:700;font-size:14px;line-height:1.2;">Pagamento via Pix</div>',
              '<div style="color:rgba(255,255,255,0.6);font-size:10.5px;">Confirmação automática e imediata</div>',
            '</div>',
          '</div>',
          '<div id="pix-timer" style="background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.18);color:#fff;padding:5px 11px;border-radius:100px;font-size:12px;font-weight:700;letter-spacing:0.3px;white-space:nowrap;">⏳ 15:00</div>',
        '</div>',
        /* linha 2 — saudação */
        '<div id="pix-header-name" style="display:none;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:7px 12px;position:relative;">',
          '<span style="color:rgba(255,255,255,0.55);font-size:11px;">Olá, </span>',
          '<span id="pix-user-name" style="color:#EAB861;font-size:11px;font-weight:700;"></span>',
          '<span style="color:rgba(255,255,255,0.55);font-size:11px;"> — seu limite está reservado e aguardando pagamento.</span>',
        '</div>',
      '</div>',

      /* ─── LOADING ─── */
      '<div id="pix-loading" style="padding:56px 24px;text-align:center;">',
        '<div style="width:54px;height:54px;border:4px solid #e5e7eb;border-top-color:#D2760A;border-radius:50%;animation:pixSpin 0.75s linear infinite;margin:0 auto 18px;"></div>',
        '<p style="color:#111827;font-size:15px;margin:0 0 5px;font-weight:700;">Gerando seu Pix...</p>',
        '<p style="color:#9ca3af;font-size:13px;margin:0;">Conectando com o Banco Central</p>',
      '</div>',

      /* ─── ERRO INLINE ─── */
      '<div id="pix-error" style="display:none;padding:36px 24px;text-align:center;">',
        '<div style="width:58px;height:58px;background:#fef2f2;border:1.5px solid #fecaca;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;font-size:24px;">⚠️</div>',
        '<h3 style="margin:0 0 6px;color:#111827;font-size:18px;font-weight:800;">Não foi possível gerar o Pix</h3>',
        '<p id="pix-error-msg" style="color:#6b7280;font-size:13.5px;margin:0 0 20px;line-height:1.5;">Tente novamente em instantes.</p>',
        '<button type="button" onclick="_pixRetry()" style="width:100%;background:linear-gradient(135deg,#D2760A,#A85A08);color:#fff;border:0;border-radius:12px;padding:13px 16px;font-weight:800;font-size:14.5px;cursor:pointer;margin-bottom:10px;">Tentar novamente</button>',
        '<button type="button" onclick="_pixCloseModal()" style="width:100%;background:#f3f4f6;color:#374151;border:0;border-radius:12px;padding:11px 16px;font-weight:700;font-size:13px;cursor:pointer;">Voltar</button>',
      '</div>',

      /* ─── CONTEÚDO ─── */
      '<div id="pix-content" style="display:none;">',

        /* REFRAME DE VALOR — falta só X pra liberar Y */
        '<div id="pix-reframe" style="margin:16px 20px 0;background:linear-gradient(135deg,#7c4a08,#D2760A);color:#fff;border-radius:15px;padding:14px 16px;text-align:center;box-shadow:0 12px 28px -14px rgba(140,84,12,.6);">',
          '<div style="font-size:11px;color:#F5DDAC;font-weight:700;letter-spacing:.5px;text-transform:uppercase;">✅ Seu crédito está reservado</div>',
          '<div id="pix-reframe-credit" style="font-size:28px;font-weight:900;letter-spacing:-.8px;margin:2px 0 1px;">R$ 0</div>',
          '<div style="font-size:13px;color:#F7E8CE;">falta só <b id="pix-reframe-fee" style="color:#fff;">R$ 0</b> pra liberar na sua conta</div>',
        '</div>',
        /* ESCASSEZ */
        '<div style="margin:10px 20px 0;display:flex;align-items:center;gap:8px;background:#fff7ed;border:1px solid #fed7aa;border-radius:11px;padding:9px 12px;font-size:11.5px;color:#9a3412;font-weight:600;line-height:1.4;">',
          '<span style="font-size:15px;flex-shrink:0;">⏳</span> Seu limite fica reservado só durante o tempo acima. Depois, volta para a fila.',
        '</div>',

        /* mensagem da oferta */
        '<div style="padding:16px 20px 0;">',
          '<div style="background:linear-gradient(135deg,#FDF3E3,#F8E9D2);border:1px solid rgba(210,118,10,0.18);border-radius:14px;padding:13px 15px;display:flex;gap:10px;align-items:flex-start;">',
            '<span id="pix-msg-emoji" style="font-size:22px;line-height:1;flex-shrink:0;margin-top:1px;"></span>',
            '<div>',
              '<div id="pix-msg-titulo" style="font-size:13.5px;font-weight:700;color:#7c4a08;margin-bottom:3px;line-height:1.3;"></div>',
              '<div id="pix-msg-sub" style="font-size:12px;color:#374151;line-height:1.55;"></div>',
            '</div>',
          '</div>',
        '</div>',

        /* valor */
        '<div style="padding:14px 20px 0;text-align:center;">',
          '<div style="display:inline-flex;align-items:baseline;gap:6px;background:#f9fafb;border:2px solid #e5e7eb;border-radius:14px;padding:10px 22px;">',
            '<span style="font-size:12px;color:#6b7280;font-weight:500;">Total a pagar:</span>',
            '<span id="pix-amount-display" style="font-size:24px;font-weight:800;color:#111827;letter-spacing:-0.5px;"></span>',
          '</div>',
        '</div>',

        /* QR code + instruções */
        '<div style="padding:14px 20px 0;">',
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">',
            '<div style="flex:1;height:1px;background:#f0f0f0;"></div>',
            '<span style="font-size:10.5px;color:#9ca3af;white-space:nowrap;">Escaneie o QR Code</span>',
            '<div style="flex:1;height:1px;background:#f0f0f0;"></div>',
          '</div>',
          '<div style="text-align:center;">',
            '<div id="pix-qr-wrap" style="display:inline-block;background:#fff;border:2px solid #e5e7eb;border-radius:18px;padding:10px;">',
              '<img id="pix-qr-img" src="" alt="QR Code Pix" width="188" height="188" style="display:block;border-radius:10px;">',
            '</div>',
          '</div>',
          /* mini guia de 3 passos */
          '<div style="display:flex;justify-content:center;gap:0;margin-top:11px;">',
            _pixStep('1', 'Abra seu banco'),
            _pixArrow(),
            _pixStep('2', 'Escaneie o QR'),
            _pixArrow(),
            _pixStep('3', 'Confirme e pronto'),
          '</div>',
        '</div>',

        /* código copia e cola */
        '<div style="padding:14px 20px 0;">',
          '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">',
            '<div style="flex:1;height:1px;background:#f0f0f0;"></div>',
            '<span style="font-size:10.5px;color:#9ca3af;white-space:nowrap;padding:0 6px;">ou use o código Pix Copia e Cola</span>',
            '<div style="flex:1;height:1px;background:#f0f0f0;"></div>',
          '</div>',
          '<div style="display:flex;gap:8px;">',
            '<input id="pix-code" type="text" readonly style="flex:1;min-width:0;padding:11px 13px;border:1.5px solid #e5e7eb;border-radius:12px;font-size:10.5px;color:#374151;background:#fafafa;font-family:monospace;outline:none;" value="">',
            '<button id="pix-copy-btn" onclick="pixCopyCode(this)" style="background:linear-gradient(135deg,#D2760A,#A85A08);color:#fff;border:none;border-radius:12px;padding:11px 17px;font-weight:700;cursor:pointer;font-size:13px;white-space:nowrap;box-shadow:0 3px 10px rgba(210,118,10,0.3);">Copiar</button>',
          '</div>',
        '</div>',

        /* status */
        '<div style="padding:14px 20px;">',
          '<div style="background:#FDF3E3;border:1.5px solid #F1DDB6;border-radius:14px;padding:12px 14px;overflow:hidden;position:relative;">',
            '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">',
              '<span style="display:inline-block;width:8px;height:8px;background:#D2760A;border-radius:50%;animation:pixPulse 1.4s ease-in-out infinite;flex-shrink:0;"></span>',
              '<span style="font-size:12.5px;color:#A85A08;font-weight:600;">Verificando pagamento automaticamente...</span>',
            '</div>',
            '<div style="height:3px;background:#F1DDB6;border-radius:3px;overflow:hidden;position:relative;">',
              '<div style="position:absolute;height:100%;background:linear-gradient(90deg,#D2760A,#EE9412,#D2760A);border-radius:3px;animation:pixBarLoop 2.2s ease-in-out infinite;"></div>',
            '</div>',
          '</div>',
        '</div>',

        /* botão "já paguei" */
        '<div style="padding:0 20px 6px;">',
          '<button id="pix-paid-check" type="button" onclick="pixCheckNow(this)" style="width:100%;background:#fff;border:1.6px solid #D2760A;color:#A85A08;border-radius:12px;padding:12px;font-weight:800;font-size:13.5px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;">',
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg> Já fiz o pagamento',
          '</button>',
          '<div id="pix-paid-check-msg" style="display:none;text-align:center;font-size:11.5px;color:#6b7280;margin-top:7px;line-height:1.4;"></div>',
        '</div>',

        /* rodapé — selos */
        '<div style="padding:0 20px 18px;display:flex;justify-content:center;gap:18px;flex-wrap:wrap;border-top:1px solid #f3f4f6;padding-top:14px;">',
          _pixSeal('<path stroke="#A85A08" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 'Ambiente 100% seguro'),
          _pixSeal('<rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="#A85A08" stroke-width="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="#A85A08" stroke-width="2" stroke-linecap="round"/>', 'Criptografia SSL'),
          _pixSeal('<circle cx="12" cy="12" r="10" stroke="#A85A08" stroke-width="2"/><polyline points="12 6 12 12 16 14" stroke="#A85A08" stroke-width="2" stroke-linecap="round"/>', 'Confirmação na hora'),
        '</div>',

      '</div>',

      /* ─── PAGO ─── */
      '<div id="pix-paid" style="display:none;padding:56px 24px;text-align:center;">',
        '<div style="width:84px;height:84px;background:linear-gradient(135deg,#F1DDB6,#E9C588);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 22px;box-shadow:0 12px 32px rgba(210,118,10,0.3);">',
          '<svg width="42" height="42" fill="none" stroke="#A85A08" viewBox="0 0 24 24" style="animation:pixCheckIn 0.45s cubic-bezier(.22,.68,0,1.2) both;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>',
        '</div>',
        '<h3 style="margin:0 0 6px;color:#111827;font-size:22px;font-weight:800;">Pagamento confirmado!</h3>',
        '<p style="color:#6b7280;font-size:14px;margin:0 0 24px;line-height:1.5;">Obrigado! Avançando para a próxima etapa...</p>',
        '<div style="display:flex;align-items:center;justify-content:center;gap:7px;">',
          '<div style="width:8px;height:8px;background:#D2760A;border-radius:50%;animation:pixPulse 0.6s ease-in-out infinite;"></div>',
          '<div style="width:8px;height:8px;background:#D2760A;border-radius:50%;animation:pixPulse 0.6s 0.15s ease-in-out infinite;"></div>',
          '<div style="width:8px;height:8px;background:#D2760A;border-radius:50%;animation:pixPulse 0.6s 0.3s ease-in-out infinite;"></div>',
        '</div>',
      '</div>',

    '</div>',
  ].join('');

  document.body.appendChild(el);

  /* pop de retenção (exit-intent ao apertar voltar) */
  if (!document.getElementById('pix-retain')) {
    var retain = document.createElement('div');
    retain.id = 'pix-retain';
    retain.style.cssText = 'display:none;position:fixed;inset:0;z-index:100000;background:rgba(20,15,10,.86);backdrop-filter:blur(6px);align-items:center;justify-content:center;padding:22px;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;';
    retain.innerHTML = [
      '<div style="background:#fff;border-radius:22px;max-width:360px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 30px 70px rgba(0,0,0,.5);">',
        '<div style="font-size:44px;line-height:1;margin-bottom:8px;">🎁</div>',
        '<h3 style="margin:0 0 8px;font-size:20px;font-weight:900;color:#7c4a08;">Espera! Não perca seu crédito</h3>',
        '<p style="margin:0 0 18px;font-size:14px;color:#374151;line-height:1.5;">Seus <b id="pix-retain-credit" style="color:#7c4a08;">R$ 0</b> ainda estão <b>reservados</b>. Falta só pagar a taxa pra liberar na sua conta — leva 1 minuto.</p>',
        '<button type="button" onclick="pixRetainStay()" style="width:100%;background:linear-gradient(135deg,#D2760A,#A85A08);color:#fff;border:0;border-radius:13px;padding:15px;font-weight:800;font-size:15.5px;cursor:pointer;box-shadow:0 14px 28px -12px rgba(168,90,8,.7);">Continuar e liberar meu crédito</button>',
      '</div>'
    ].join('');
    document.body.appendChild(retain);
  }
  return el;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _pixEnsureModal);
} else {
  _pixEnsureModal();
}

/* helpers de string para o HTML do modal */
function _pixStep(n, label) {
  return '<div style="text-align:center;flex:1;">'
    + '<div style="width:22px;height:22px;background:#FDF3E3;border:1.5px solid #EAB861;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 4px;font-size:10px;font-weight:700;color:#A85A08;">' + n + '</div>'
    + '<div style="font-size:10px;color:#6b7280;line-height:1.3;">' + label + '</div>'
    + '</div>';
}
function _pixArrow() {
  return '<div style="font-size:11px;color:#d1d5db;padding:0 2px;margin-top:4px;">›</div>';
}
function _pixSeal(pathSvg, text) {
  return '<span style="display:flex;align-items:center;gap:5px;font-size:10.5px;color:#6b7280;">'
    + '<svg width="13" height="13" fill="none" viewBox="0 0 24 24">' + pathSvg + '</svg>'
    + text
    + '</span>';
}

/* ─── lógica ─── */

var _pixPollInterval = null;
var _pixTimerInterval = null;
var _pixTimerSecs = 900;
var _pixCurrentTxn = null;
var _pixCurrentGateway = '';
var _pixCurrentAmount = 0;
var _pixCurrentUpKey = '';
var _pixPurchaseFired = false;
var _pixInFlight = false;

function _pixStatusUrl(txnId, gw) {
  var url = '/api/status?id=' + encodeURIComponent(String(txnId || ''));
  if (gw === 'xspay' || gw === 'pagveo') {
    url += '&gw=' + encodeURIComponent(gw);
  }
  return url;
}

// Purchase no navegador quando o pagamento confirma — eventID = txnId (mesmo do webhook CAPI → dedup)
function _pixFirePurchase() {
  if (_pixPurchaseFired || !_pixCurrentTxn) return;
  _pixPurchaseFired = true;
  if (typeof fbq !== 'function') return;
  fbq('track', 'Purchase', { value: Number(_pixCurrentAmount) || 0, currency: 'BRL' }, { eventID: String(_pixCurrentTxn) });
  // Venda da oferta PRINCIPAL (front = seguro) → evento custom separado p/ otimizar aquisição
  var base = (_pixCurrentUpKey || '').replace('_ds', '');
  if (base === 'seguro') {
    fbq('trackCustom', 'PurchaseFront', { value: Number(_pixCurrentAmount) || 0, currency: 'BRL' }, { eventID: String(_pixCurrentTxn) + '_front' });
  }
}

function redirect(upKey) {
  _pixOpenModal(upKey);
}

function _pixCollectCustomerData() {
  var nome = '', cpf = '', email = '', phone = '';
  var params = new URLSearchParams(window.location.search);
  try {
    nome = localStorage.getItem('nome') || localStorage.getItem('name') || '';
    cpf = localStorage.getItem('cpf') || localStorage.getItem('document') || '';
    email = localStorage.getItem('email') || '';
    phone = localStorage.getItem('telefone') || localStorage.getItem('telephone') || '';
  } catch (e) {}

  nome = nome || params.get('nome') || params.get('name') || '';
  cpf = cpf || params.get('cpf') || params.get('document') || '';
  email = email || params.get('email') || '';
  phone = phone || params.get('telefone') || params.get('telephone') || params.get('phone') || '';

  cpf = String(cpf).replace(/\D/g, '');
  phone = String(phone).replace(/\D/g, '');

  nome = nome.trim();
  email = email.trim().toLowerCase();

  try {
    if (nome) localStorage.setItem('nome', nome);
    if (cpf) localStorage.setItem('cpf', cpf);
    if (email) localStorage.setItem('email', email);
    if (phone) {
      localStorage.setItem('telefone', phone);
      localStorage.setItem('telephone', phone);
    }
  } catch (e) {}
  return { nome: nome, cpf: cpf, email: email, phone: phone };
}

function _pixPendingKey(upKey) {
  return '_pix_pending_' + String(upKey || '').replace(/[^a-zA-Z0-9_-]/g, '');
}

function _pixPaidKey(upKey) {
  return '_pix_paid_' + String(upKey || '').replace(/[^a-zA-Z0-9_-]/g, '');
}

function _pixPaidOfferKeys(upKey) {
  var base = String(upKey || '').replace(/_ds$/, '');
  return [base, base + '_ds'];
}

function _pixReadPaid(upKey) {
  try {
    var saved = JSON.parse(localStorage.getItem(_pixPaidKey(upKey)) || 'null');
    if (!saved || !saved.paidAt) return null;
    if (Date.now() - Number(saved.paidAt) > 30 * 24 * 60 * 60 * 1000) {
      _pixPaidOfferKeys(upKey).forEach(function(key) {
        localStorage.removeItem(_pixPaidKey(key));
      });
      return null;
    }
    return saved;
  } catch (e) {
    return null;
  }
}

function _pixMarkPaid(upKey, txnId, amount) {
  var paid = JSON.stringify({
    txnId: String(txnId || ''),
    amount: Number(amount) || 0,
    paidAt: Date.now()
  });
  try {
    _pixPaidOfferKeys(upKey).forEach(function(key) {
      localStorage.setItem(_pixPaidKey(key), paid);
      localStorage.removeItem(_pixPendingKey(key));
    });
  } catch (e) {}
}

function _pixReadPending(upKey) {
  try {
    var saved = JSON.parse(localStorage.getItem(_pixPendingKey(upKey)) || 'null');
    if (!saved || !saved.txnId || !saved.qrcode || !saved.createdAt) return null;
    var currentProduct = PIX_PRODUCTS[upKey];
    if (currentProduct && Math.abs(Number(saved.amount) - Number(currentProduct.price)) > 0.001) {
      localStorage.removeItem(_pixPendingKey(upKey));
      return null;
    }
    if (Date.now() - Number(saved.createdAt) > 24 * 60 * 60 * 1000) {
      localStorage.removeItem(_pixPendingKey(upKey));
      return null;
    }
    return saved;
  } catch (e) {
    return null;
  }
}

function _pixSavePending(upKey, data) {
  try {
    localStorage.setItem(_pixPendingKey(upKey), JSON.stringify({
      success: true,
      txnId: data.txnId,
      qrcode: data.qrcode,
      qrcodeImage: data.qrcodeImage || null,
      amount: data.amount,
      status: data.status || 'waiting_payment',
      gateway: data.gateway || '',
      createdAt: Date.now()
    }));
  } catch (e) {}
}

function _pixClearPending(upKey) {
  try { localStorage.removeItem(_pixPendingKey(upKey)); } catch (e) {}
}

function _pixShowError(message) {
  _pixInFlight = false;
  var loadingEl = document.getElementById('pix-loading');
  var contentEl = document.getElementById('pix-content');
  var paidEl = document.getElementById('pix-paid');
  var errorEl = document.getElementById('pix-error');
  var errorMsgEl = document.getElementById('pix-error-msg');
  if (loadingEl) loadingEl.style.display = 'none';
  if (contentEl) contentEl.style.display = 'none';
  if (paidEl) paidEl.style.display = 'none';
  if (errorMsgEl) errorMsgEl.textContent = message || 'Não foi possível gerar o Pix agora. Tente novamente.';
  if (errorEl) errorEl.style.display = 'block';
}

function _pixRetry() {
  if (!_pixCurrentUpKey) return;
  _pixInFlight = false;
  _pixOpenModal(_pixCurrentUpKey);
}
window._pixRetry = _pixRetry;

var _pixPreloadState = {};
var _pixSessionPreloaded = {};

function _pixDetectPageOffer() {
  try {
    var path = (window.location.pathname || '').replace(/\/+$/, '');
    var dsMatch = path.match(/\/downsell\/(front|up\d+)(?:\.html)?$/i);
    if (dsMatch) {
      return dsMatch[1].toLowerCase() === 'front' ? 'seguro_ds' : dsMatch[1].toLowerCase() + '_ds';
    }
    var upMatch = path.match(/\/(up\d+)(?:\/index\.html)?$/i);
    if (upMatch && PIX_PRODUCTS[upMatch[1].toLowerCase()]) {
      return upMatch[1].toLowerCase();
    }
    if (/\/9(?:\.html)?$/i.test(path)) {
      return 'seguro';
    }
  } catch (e) {}
  return null;
}

function _pixPreloadOffer(upKey) {
  if (!upKey || !PIX_PRODUCTS[upKey] || _pixInFlight) return null;
  if (_pixReadPaid(upKey) || _pixReadPending(upKey)) return null;
  if (_pixPreloadState[upKey]) return _pixPreloadState[upKey];

  var customer = _pixCollectCustomerData();
  var utms = getUtms();
  var fbCookies = _getFbCookies();
  var ac = ('AbortController' in window) ? new AbortController() : null;
  var to = ac ? setTimeout(function () { ac.abort(); }, 95000) : null;

  var p = fetch('/api/pix', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      upKey: upKey,
      nome: customer.nome,
      cpf: customer.cpf,
      email: customer.email,
      phone: customer.phone,
      eid: _persistEid(),
      utms: utms,
      fbp: fbCookies.fbp,
      fbc: fbCookies.fbc,
      sourceUrl: window.location.href
    }),
    signal: ac ? ac.signal : undefined
  }).then(function (r) {
    return r.text().then(function (txt) {
      var data;
      try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = {}; }
      data._httpStatus = r.status;
      return data;
    });
  }).then(function (data) {
    if (to) clearTimeout(to);
    if (data && data.success && data.qrcode && data.txnId) {
      _pixSavePending(upKey, data);
      _pixSessionPreloaded[upKey] = data.txnId;
      return data;
    }
    delete _pixPreloadState[upKey];
    return null;
  }).catch(function () {
    if (to) clearTimeout(to);
    delete _pixPreloadState[upKey];
    return null;
  });

  _pixPreloadState[upKey] = p;
  return p;
}

function _pixTrackClickCapi(upKey, customer, fbCookies, icEventId, leadEventId) {
  var prod = PIX_PRODUCTS[upKey];
  var base = {
    email: customer.email,
    phone: customer.phone,
    nome: customer.nome,
    cpf: customer.cpf,
    eid: _persistEid(),
    fbp: fbCookies.fbp,
    fbc: fbCookies.fbc,
    sourceUrl: window.location.href
  };
  if (icEventId) {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ eventName: 'InitiateCheckout', eventId: icEventId, value: prod ? prod.price : 0 }, base)),
      keepalive: true
    }).catch(function () {});
  }
  if (leadEventId) {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ eventName: 'Lead', eventId: leadEventId }, base)),
      keepalive: true
    }).catch(function () {});
  }
}

function _pixSchedulePreload() {
  setTimeout(function () {
    var offer = _pixDetectPageOffer();
    if (offer) _pixPreloadOffer(offer);
  }, 350);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _pixSchedulePreload);
} else {
  _pixSchedulePreload();
}

function _pixOpenModal(upKey) {
  var modal = _pixEnsureModal();
  if (!modal) return;
  if (_pixInFlight) return;   // trava clique-duplo: evita gerar 2 transações
  _pixInFlight = true;

  try {
    modal.style.display = 'flex';
    _pixPurchaseFired = false;
    _pixCurrentUpKey = upKey;

    var loadingEl = document.getElementById('pix-loading');
    var errorEl = document.getElementById('pix-error');
    var contentEl = document.getElementById('pix-content');
    var paidEl = document.getElementById('pix-paid');
    if (errorEl) errorEl.style.display = 'none';

    // Uma oferta já confirmada não pode gerar outro PIX no mesmo navegador.
    var paidOffer = _pixReadPaid(upKey);
    if (paidOffer) {
      _pixPurchaseFired = true;
      _pixCurrentTxn = paidOffer.txnId || null;
      _pixCurrentAmount = paidOffer.amount || 0;
      if (loadingEl) loadingEl.style.display = 'none';
      if (contentEl) contentEl.style.display = 'none';
      if (paidEl) paidEl.style.display = 'block';
      setTimeout(function() {
        _pixCloseModal();
        if (typeof redirectToNextUpsell === 'function') redirectToNextUpsell();
      }, 900);
      return;
    }

    // event_ids p/ dedup: dispara no navegador com {eventID} e manda os MESMOS ids p/ a CAPI (/api/pix ou /api/track)
    var _icEventId = genEventId('ic');
    var _leadEventId = genEventId('lead');
    if (typeof fbq === 'function') {
      var _prod = PIX_PRODUCTS[upKey];
      fbq('track', 'InitiateCheckout', _prod ? { value: _prod.price, currency: 'BRL', content_name: _prod.name } : {}, { eventID: _icEventId });
      fbq('track', 'Lead', {}, { eventID: _leadEventId });
    }
    if (loadingEl) loadingEl.style.display = 'block';
    if (contentEl) contentEl.style.display = 'none';
    if (paidEl) paidEl.style.display = 'none';

    var customer = _pixCollectCustomerData();
    var nome = customer.nome, cpf = customer.cpf, email = customer.email, phone = customer.phone;
    var utms = getUtms();

    // mostra saudação se tiver nome
    var userNameEl = document.getElementById('pix-user-name');
    var headerNameEl = document.getElementById('pix-header-name');
    if (nome && userNameEl && headerNameEl) {
      userNameEl.textContent = nome.split(' ')[0];
      headerNameEl.style.display = 'block';
    }

    var fbCookies = _getFbCookies();
    var _pixAC = ('AbortController' in window) ? new AbortController() : null;
    var _pixTO = _pixAC ? setTimeout(function () { _pixAC.abort(); }, 95000) : null;
    var savedPayment = _pixReadPending(upKey);
    var inFlightPreload = _pixPreloadState[upKey];
    var pixRequest;

    var createFreshPix = function() {
      return fetch('/api/pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upKey: upKey, nome: nome, cpf: cpf, email: email, phone: phone, eid: _persistEid(), utms: utms, fbp: fbCookies.fbp, fbc: fbCookies.fbc, sourceUrl: window.location.href, icEventId: _icEventId, leadEventId: _leadEventId }),
        signal: _pixAC ? _pixAC.signal : undefined
      }).then(function(r) {
        return r.text().then(function(txt) {
          var data;
          try {
            data = txt ? JSON.parse(txt) : {};
          } catch (e) {
            data = { success: false, error: 'Resposta inválida ao gerar o Pix.' };
          }
          data._httpStatus = r.status;
          return data;
        });
      });
    };

    if (savedPayment && _pixSessionPreloaded[upKey] === savedPayment.txnId) {
      _pixTrackClickCapi(upKey, customer, fbCookies, _icEventId, _leadEventId);
      savedPayment._reused = true;
      pixRequest = Promise.resolve(savedPayment);
    } else if (savedPayment) {
      _pixTrackClickCapi(upKey, customer, fbCookies, _icEventId, _leadEventId);
      pixRequest = fetch(_pixStatusUrl(savedPayment.txnId, savedPayment.gateway), {
        signal: _pixAC ? _pixAC.signal : undefined
      }).then(function(r) {
        return r.json();
      }).then(function(statusData) {
        if (statusData && statusData.gateway && !savedPayment.gateway) {
          savedPayment.gateway = statusData.gateway;
          _pixSavePending(upKey, savedPayment);
        }
        if (statusData && statusData.paid) {
          return {
            success: true,
            paid: true,
            txnId: savedPayment.txnId,
            amount: savedPayment.amount,
            gateway: (statusData && statusData.gateway) || savedPayment.gateway || ''
          };
        }
        if (statusData && statusData.success && (statusData.status === 'pending' || statusData.status === 'waiting_payment')) {
          savedPayment._reused = true;
          return savedPayment;
        }
        _pixClearPending(upKey);
        return createFreshPix();
      }).catch(function() {
        _pixClearPending(upKey);
        return createFreshPix();
      });
    } else if (inFlightPreload) {
      pixRequest = inFlightPreload.then(function(data) {
        if (data && data.success && data.qrcode) {
          _pixTrackClickCapi(upKey, customer, fbCookies, _icEventId, _leadEventId);
          data._reused = true;
          return data;
        }
        return createFreshPix();
      }).catch(function() {
        return createFreshPix();
      });
    } else {
      pixRequest = createFreshPix();
    }

    pixRequest.then(function(data) {
      if (_pixTO) clearTimeout(_pixTO);
      if (!data || !data.success) {
        _pixShowError((data && data.error) || 'Não foi possível gerar o Pix. Tente novamente.');
        return;
      }

      if (data.paid) {
        _pixCurrentTxn = data.txnId;
        _pixCurrentGateway = data.gateway || '';
        _pixCurrentAmount = data.amount;
        _pixMarkPaid(upKey, data.txnId, data.amount);
        _pixClearPending(upKey);
        _pixFirePurchase();
        if (loadingEl) loadingEl.style.display = 'none';
        if (contentEl) contentEl.style.display = 'none';
        if (paidEl) paidEl.style.display = 'block';
        setTimeout(function() {
          _pixCloseModal();
          if (typeof redirectToNextUpsell === 'function') redirectToNextUpsell();
        }, 1200);
        return;
      }

      if (!data.qrcode) {
        _pixClearPending(upKey);
        _pixShowError('Código Pix incompleto. Tente novamente.');
        return;
      }

      if (!data._reused) _pixSavePending(upKey, data);

      var msg = PIX_MESSAGES[upKey] || PIX_MESSAGES[upKey.replace('_ds', '')] || { emoji: '💳', titulo: 'Pagamento via Pix', sub: 'Pague agora e continue o processo.' };
      document.getElementById('pix-msg-emoji').textContent = msg.emoji;
      document.getElementById('pix-msg-titulo').textContent = msg.titulo;
      document.getElementById('pix-msg-sub').textContent = msg.sub;

      var amountFmt = 'R$ ' + Number(data.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      document.getElementById('pix-amount-display').textContent = amountFmt;

      var qrImgEl = document.getElementById('pix-qr-img');
      try {
        var _q = qrcode(0, 'M');
        _q.addData(data.qrcode);
        _q.make();
        qrImgEl.src = _q.createDataURL(5, 4);
      } catch (_e) {
        qrImgEl.src = data.qrcodeImage || ('https://api.qrserver.com/v1/create-qr-code/?data=' + encodeURIComponent(data.qrcode) + '&size=188x188&margin=6&bgcolor=ffffff');
      }

      document.getElementById('pix-code').value = data.qrcode;

      // reframe de valor: "falta só X pra liberar seus R$ Y"
      _pixCurrentTxn = data.txnId;
      _pixCurrentGateway = data.gateway || '';
      _pixCurrentAmount = data.amount;
      var credit = parseFloat(localStorage.getItem('selectedLoanAmount')) || 0;
      var rf = document.getElementById('pix-reframe');
      if (credit > 0 && rf) {
        var creditFmt = 'R$ ' + credit.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
        document.getElementById('pix-reframe-credit').textContent = creditFmt;
        document.getElementById('pix-reframe-fee').textContent = amountFmt;
        var rc = document.getElementById('pix-retain-credit'); if (rc) rc.textContent = creditFmt;
        rf.style.display = '';
      } else if (rf) { rf.style.display = 'none'; }

      _pixInFlight = false;
      if (loadingEl) loadingEl.style.display = 'none';
      if (errorEl) errorEl.style.display = 'none';
      if (contentEl) contentEl.style.display = 'block';
      // AddPaymentInfo (viu o QR) — navegador + CAPI com dedup pelo mesmo eventID
      if (typeof fbq === 'function') {
        var _apiEventId = genEventId('api');
        fbq('track', 'AddPaymentInfo', { value: data.amount, currency: 'BRL' }, { eventID: _apiEventId });
        fetch('/api/track', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ eventName: 'AddPaymentInfo', eventId: _apiEventId, value: data.amount, email: email, phone: phone, nome: nome, cpf: cpf, eid: _persistEid(), fbp: fbCookies.fbp, fbc: fbCookies.fbc, sourceUrl: window.location.href }),
          keepalive: true,
        }).catch(function () {});
      }

      _pixStartTimer();
      _pixStartPolling(data.txnId, _pixCurrentGateway);
    })
    .catch(function(err) {
      if (_pixTO) clearTimeout(_pixTO);
      var timeoutMsg = err && err.name === 'AbortError'
        ? 'O servidor demorou para responder. Toque em "Tentar novamente".'
        : 'Erro de conexão ao gerar o Pix. Toque em "Tentar novamente".';
      _pixShowError(timeoutMsg);
    });
  } catch (syncErr) {
    _pixShowError('Não foi possível abrir o pagamento Pix. Tente novamente.');
  }
}

function pixCopyCode(btn) {
  var code = document.getElementById('pix-code').value;
  function onCopied() {
    btn.textContent = '✓ Copiado!';
    btn.style.background = 'linear-gradient(135deg,#A85A08,#7c4a08)';
    setTimeout(function() {
      btn.textContent = 'Copiar';
      btn.style.background = 'linear-gradient(135deg,#D2760A,#A85A08)';
    }, 2500);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(onCopied).catch(function() { _pixFallbackCopy(onCopied); });
  } else {
    _pixFallbackCopy(onCopied);
  }
}

function _pixFallbackCopy(cb) {
  var input = document.getElementById('pix-code');
  input.select();
  input.setSelectionRange(0, 99999);
  try { document.execCommand('copy'); } catch(e) {}
  if (cb) cb();
}

function _pixStartTimer() {
  _pixTimerSecs = 900;
  clearInterval(_pixTimerInterval);
  _pixTimerInterval = setInterval(function() {
    _pixTimerSecs--;
    var m = Math.floor(_pixTimerSecs / 60).toString().padStart(2, '0');
    var s = (_pixTimerSecs % 60).toString().padStart(2, '0');
    var el = document.getElementById('pix-timer');
    if (!el) return;
    if (_pixTimerSecs > 60) {
      el.textContent = '⏳ ' + m + ':' + s;
      el.style.background = 'rgba(255,255,255,0.12)';
      el.style.color = '#fff';
      el.style.borderColor = 'rgba(255,255,255,0.18)';
    } else {
      el.textContent = '⚠️ ' + m + ':' + s;
      el.style.background = 'rgba(254,202,202,0.2)';
      el.style.color = '#fca5a5';
      el.style.borderColor = 'rgba(252,165,165,0.3)';
    }
    if (_pixTimerSecs <= 0) {
      clearInterval(_pixTimerInterval);
      _pixStopPolling();
      el.textContent = '❌ Expirado';
    }
  }, 1000);
}

var _pixPollInFlight = false;
var _pixPollAttempt = 0;
var _pixPollVisibilityHandler = null;
var _PIX_POLL_DELAYS = [6000, 10000, 15000, 20000, 30000];

function _pixStopPolling() {
  if (_pixPollInterval) {
    clearTimeout(_pixPollInterval);
    _pixPollInterval = null;
  }
  _pixPollInFlight = false;
  if (_pixPollVisibilityHandler) {
    document.removeEventListener('visibilitychange', _pixPollVisibilityHandler);
    _pixPollVisibilityHandler = null;
  }
}

function _pixStartPolling(txnId, gw) {
  _pixStopPolling();
  _pixPollAttempt = 0;

  function scheduleNext() {
    if (_pixTimerSecs <= 0 || !_pixCurrentTxn || _pixCurrentTxn !== txnId) return;
    if (document.hidden) return;
    var delay = _PIX_POLL_DELAYS[Math.min(_pixPollAttempt, _PIX_POLL_DELAYS.length - 1)];
    _pixPollInterval = setTimeout(runCheck, delay);
  }

  function runCheck() {
    if (_pixTimerSecs <= 0 || !_pixCurrentTxn || _pixCurrentTxn !== txnId) {
      _pixStopPolling();
      return;
    }
    if (document.hidden || _pixPollInFlight) return;
    _pixPollInFlight = true;
    _pixPollAttempt++;
    fetch(_pixStatusUrl(txnId, gw))
      .then(function(r) { return r.json(); })
      .then(function(data) {
        _pixPollInFlight = false;
        if (data && data.paid) {
          _pixStopPolling();
          clearInterval(_pixTimerInterval);
          _pixMarkPaid(_pixCurrentUpKey, _pixCurrentTxn, _pixCurrentAmount);
          _pixClearPending(_pixCurrentUpKey);
          _pixFirePurchase();
          document.getElementById('pix-content').style.display = 'none';
          document.getElementById('pix-paid').style.display = 'block';
          setTimeout(function() {
            _pixCloseModal();
            if (typeof redirectToNextUpsell === 'function') {
              redirectToNextUpsell();
            }
          }, 2200);
          return;
        }
        scheduleNext();
      })
      .catch(function() {
        _pixPollInFlight = false;
        scheduleNext();
      });
  }

  _pixPollVisibilityHandler = function() {
    if (document.hidden) {
      if (_pixPollInterval) { clearTimeout(_pixPollInterval); _pixPollInterval = null; }
    } else if (_pixTimerSecs > 0 && _pixCurrentTxn === txnId) {
      if (_pixPollInterval) { clearTimeout(_pixPollInterval); _pixPollInterval = null; }
      runCheck();
    }
  };
  document.addEventListener('visibilitychange', _pixPollVisibilityHandler);
  scheduleNext();
}

function _pixCloseModal() {
  _pixInFlight = false;
  _pixStopPolling();
  clearInterval(_pixTimerInterval);
  var modal = document.getElementById('pix-modal');
  if (modal) modal.style.display = 'none';
}

/* botão "Já fiz o pagamento" — checa o status na hora */
function pixCheckNow(btn) {
  if (!_pixCurrentTxn) return;
  var msg = document.getElementById('pix-paid-check-msg');
  if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }
  if (msg) { msg.style.display = 'block'; msg.textContent = 'Verificando seu pagamento...'; }
  fetch(_pixStatusUrl(_pixCurrentTxn, _pixCurrentGateway))
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data && data.paid) {
        _pixStopPolling(); clearInterval(_pixTimerInterval);
        _pixMarkPaid(_pixCurrentUpKey, _pixCurrentTxn, _pixCurrentAmount);
        _pixClearPending(_pixCurrentUpKey);
        _pixFirePurchase();
        document.getElementById('pix-content').style.display = 'none';
        document.getElementById('pix-paid').style.display = 'block';
        setTimeout(function () { _pixCloseModal(); if (typeof redirectToNextUpsell === 'function') redirectToNextUpsell(); }, 2200);
      } else {
        if (msg) msg.textContent = 'Ainda não identificamos. Se já pagou, aguarde alguns segundos que confirma sozinho. ⏳';
        if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
      }
    })
    .catch(function () {
      if (msg) msg.textContent = 'Tente de novo em instantes.';
      if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
    });
}
window.pixCheckNow = pixCheckNow;

/* pop de retenção */
function pixRetainStay() { var r = document.getElementById('pix-retain'); if (r) r.style.display = 'none'; }
window.pixRetainStay = pixRetainStay;

window.addEventListener('popstate', function () {
  var modal = document.getElementById('pix-modal');
  var retain = document.getElementById('pix-retain');
  var paid = document.getElementById('pix-paid');
  var modalOpen = modal && getComputedStyle(modal).display !== 'none';
  var jaPago = paid && paid.style.display === 'block';
  if (modalOpen && retain && !jaPago && retain.style.display === 'none') {
    history.pushState({}, '', location.href); // re-trava
    retain.style.display = 'flex';
  }
});

// Bloqueia navegação para trás
history.pushState({}, '', location.href);
history.pushState({}, '', location.href);
