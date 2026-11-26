import {API_BASE_URL} from './config.js';
import {clearToken, getToken} from '../../src/services/session.js';
export async function api(path,{method='GET',body,auth=false,blob=false}={}){
 const token = auth ? getToken() : null;
 const headers={}; if(auth){if(!token)throw Object.assign(new Error('Vui lòng đăng nhập.'),{status:401});headers.Authorization=`Bearer ${token}`;}
 if(body!==undefined && !(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body);}
 let res;try{res=await fetch(API_BASE_URL.replace(/\/$/,'')+path,{method,headers,body,signal:AbortSignal.timeout(15000)});}catch(e){throw new Error('Không kết nối được API. Kiểm tra backend cổng 8000 và CORS.');}
 if(!res.ok){const data=await res.json().catch(()=>({}));if(auth&&res.status===401)clearToken(token);throw Object.assign(new Error(typeof data.detail==='string'?data.detail:`Lỗi HTTP ${res.status}`),{status:res.status});}
 return res.status===204?null:blob?res.blob():res.json();
}
export async function me(){const u=await api('/auth/me',{auth:true});if(u.role!=='candidate')throw new Error('Tài khoản này không có hồ sơ ứng viên.');return u;}
const cvMimeTypes = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
export function cvMime(filename) {
  const dot = filename.lastIndexOf('.');
  if (dot < 0) return undefined;
  const extension = filename.slice(dot + 1).toLowerCase();
  return Object.hasOwn(cvMimeTypes, extension) ? cvMimeTypes[extension] : undefined;
}
export async function uploadCV(file) {
  const body = new FormData();
  const normalized = file.type ? file : new File([file], file.name, { type: cvMime(file.name) });
  body.append('file', normalized);
  return api('/candidate/cv', { method: 'POST', body, auth: true });
}
export function normalizeJob(j){const modes={onsite:'Tại văn phòng',remote:'Từ xa',hybrid:'Kết hợp'};return {...j,company:j.company_name||'Chưa cập nhật',category:j.category_id==null?'Chưa phân loại':`Ngành #${j.category_id}`,type:modes[j.work_mode]||'Chưa cập nhật',salaryMin:j.salary_min==null?null:Number(j.salary_min),salary:j.salary_min==null&&j.salary_max==null?'Thỏa thuận':[j.salary_min,j.salary_max].filter(x=>x!=null).map(x=>Number(x).toLocaleString('vi-VN')).join(' – '),time:j.deadline?`Hạn: ${j.deadline}`:'Việc làm'};}
function jobQuery(filters) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value != null) query.set(key, String(value));
  }
  return query;
}

export async function recentJobs(limit, filters = {}) {
  const query = jobQuery(filters);
  query.set('limit', String(limit));
  const results = await api('/jobs?' + query);
  return results.map(normalizeJob);
}

export async function jobs(filters = {}) {
  const pageSize = 100;
  const query = jobQuery({ limit: pageSize, ...filters });
  const results = [];
  while (true) {
    query.set('offset', String(results.length));
    const batch = await api('/jobs?' + query);
    results.push(...batch);
    if (batch.length < pageSize) return results.map(normalizeJob);
  }
}
export async function jobById(id){if(!/^\d+$/.test(id||''))throw Object.assign(new Error('ID công việc không hợp lệ.'),{status:404});return normalizeJob(await api('/jobs/'+encodeURIComponent(id)));}
