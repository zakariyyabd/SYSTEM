
const { useState, useEffect, useRef, useMemo } = React;
const { createRoot } = ReactDOM;
const { ShieldCheck, Plus, Search, Activity, Users, Download, Lock, Unlock, Camera, Trash2, Save, X, Eye, FileText, Database } = lucide;

// --- CONFIG ---
const INITIAL_PASSWORD = "Cadex.2026";
const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45", "46"];
const CLOTHING_SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];
const TRANSLATIONS = {"fr":{"title":"DEPOT SME AGADIR","subtitle":"Support Technique Agadir","login_prompt":"AUTHENTIFICATION REQUISE","password_placeholder":"Entrez le code d'accès","access_btn":"ACCÉDER AU SYSTÈME","access_denied":"ACCÈS REFUSÉ","total_personnel":"EFFECTIF TOTAL","storage_local":"STOCKAGE LOCAL","storage_drive":"GOOGLE DRIVE","list_workers":"LISTE DES AGENTS","search_placeholder":"RECHERCHE AGENT...","add_worker":"AJOUTER AGENT","import_data":"IMPORTER JSON","export_data":"EXPORTER JSON","settings":"PARAMÈTRES","sec_general":"I. INFORMATIONS GÉNÉRALES","sec_family":"II. FAMILLE","sec_work":"III. INFORMATIONS DE TRAVAIL","sec_docs":"IV. DOCUMENTS JOINTS","full_name":"Nom Complet","photo":"Photo","cin":"C.I.N","phone":"Téléphone","shoe_size":"Pointure (38-46)","clothing_size":"Taille Vêtement","bank_info":"Banque & RIB","bank_name":"Nom de la Banque","rib":"Numéro de Compte (RIB)","marital_status":"État Civil","status_single":"Célibataire","status_married":"Marié(e)","status_divorced":"Divorcé(e)","status_widowed":"Veuf/Veuve","spouse":"Nom de l'épouse","children":"Noms des enfants","work_city":"Ville de travail","mission":"Mission","explosives_card":"Carte Explosifs","issue_date":"Date Délivrance","expiry_date":"Date Expiration","contract_type":"Type Contrat","start_date":"Date Début","end_date":"Date Fin (ou note)","vehicle":"Véhicule de Fonction","car_type":"Type de voiture","plate":"Immatriculation","view_profile":"VOIR PROFIL","edit_profile":"MODIFIER PROFIL","delete":"SUPPRIMER","save":"ENREGISTRER","cancel":"ANNULER","add_doc":"AJOUTER DOCUMENT","doc_name":"Nom du document","upload":"CHARGER","camera":"CAMÉRA","download":"TÉLÉCHARGER","no_docs":"Aucun document joint","confirm_delete":"Confirmer la suppression ?","camera_error":"Erreur caméra","scan_doc":"SCANNER DOCUMENT","checklist":"LISTE DE CONTRÔLE","doc_id":"CIN / Carte d'identité","doc_photo":"Photo d'identité","doc_contract":"Contrat signé","doc_exp":"Permis explosifs","doc_rec":"Casier judiciaire","settings_security":"SÉCURITÉ","change_pass":"Changer Mot de Passe","drive_config":"CONFIGURATION DRIVE","drive_email":"Email Google","drive_client_id":"Client ID","drive_api_key":"API Key","connect_google":"CONNEXION GOOGLE","sync_btn":"SYNCHRONISER","new_password":"Nouveau mot de passe","mode_read":"MODE LECTURE","mode_edit":"MODE ÉDITION"},"ar":{"title":"مستودع SME أكادير","subtitle":"الدعم الفني أكادير","login_prompt":"المصادقة مطلوبة","password_placeholder":"أدخل رمز الدخول","access_btn":"الدخول للنظام","access_denied":"تم رفض الدخول","total_personnel":"إجمالي الموظفين","storage_local":"تخزين محلي","storage_drive":"جوجل درايف","list_workers":"قائمة العملاء","search_placeholder":"بحث عن عميل...","add_worker":"إضافة عميل","import_data":"استيراد JSON","export_data":"تصدير JSON","settings":"إعدادات","sec_general":"1. معلومات عامة","sec_family":"2. العائلة","sec_work":"3. معلومات العمل","sec_docs":"4. الوثائق المرفقة","full_name":"الاسم الكامل","photo":"صورة","cin":"رقم البطاقة الوطنية","phone":"الهاتف","shoe_size":"مقاس الحذاء","clothing_size":"مقاس الملابس","bank_info":"المعلومات البنكية","bank_name":"اسم البنك","rib":"رقم الحساب (RIB)","marital_status":"الوضع العائلي","status_single":"عازب","status_married":"متزوج","status_divorced":"مطلق","status_widowed":"أرمل","spouse":"اسم الزوج(ة)","children":"أسماء الأطفال","work_city":"مدينة العمل","mission":"المهمة","explosives_card":"بطاقة المتفجرات","issue_date":"تاريخ الإصدار","expiry_date":"تاريخ الانتهاء","contract_type":"نوع العقد","start_date":"تاريخ البدء","end_date":"تاريخ الانتهاء (أو ملاحظة)","vehicle":"سيارة العمل","car_type":"نوع السيارة","plate":"لوحة الترقيم","view_profile":"عرض الملف","edit_profile":"تعديل الملف","delete":"حذف","save":"حفظ","cancel":"إلغاء","add_doc":"إضافة وثيقة","doc_name":"اسم الوثيقة","upload":"تحميل","camera":"كاميرا","download":"تحميل","no_docs":"لا توجد وثائق","confirm_delete":"تأكيد الحذف؟","camera_error":"خطأ في الكاميرا","scan_doc":"مسح الوثيقة","checklist":"قائمة التحقق","doc_id":"البطاقة الوطنية","doc_photo":"صورة شخصية","doc_contract":"العقد الموقع","doc_exp":"رخصة المتفجرات","doc_rec":"السجل العدلي","settings_security":"الأمان","change_pass":"تغيير كلمة المرور","drive_config":"إعدادات درايف","drive_email":"بريد جوجل","drive_client_id":"Client ID","drive_api_key":"API Key","connect_google":"ربط حساب جوجل","sync_btn":"مزامنة","new_password":"كلمة مرور جديدة","mode_read":"وضع القراءة","mode_edit":"وضع التعديل"}};

// --- IMAGE COMPRESSION UTILITY ---
const optimizeImage = (base64Str, maxWidth = 800) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64Str;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            // Compress to JPEG 0.7 quality
            resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.onerror = () => resolve(base64Str); // Fallback
    });
};

// --- HELPERS (Defined OUTSIDE component to fix focus bug) ---
const Field = ({ label, value, children }) => (
    <div className="mb-4">
        <label className="text-[#00f0ff] text-[10px] uppercase font-bold block mb-1">{label}</label>
        {children || <div className="text-gray-300 border-l-2 border-gray-700 pl-3 py-1 font-mono text-sm min-h-[1.5rem] break-words">{value || 'N/A'}</div>}
    </div>
);

const InputField = ({ label, value, onChange, isEditing, type="text", placeholder="" }) => {
    if(!isEditing) return <Field label={label} value={value} />;
    return (
        <div className="mb-4">
            <label className="text-[#00f0ff] text-[10px] uppercase font-bold block mb-1">{label}</label>
            <input 
                type={type} 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                placeholder={placeholder}
                className="w-full bg-[#0a0a0a] border border-gray-700 p-2 text-white font-mono text-base outline-none focus:border-[#00f0ff]" 
            />
        </div>
    );
};

const SelectField = ({ label, value, options, onChange, isEditing }) => {
    if(!isEditing) return <Field label={label} value={value} />;
    return (
        <div className="mb-4">
            <label className="text-[#00f0ff] text-[10px] uppercase font-bold block mb-1">{label}</label>
            <select 
                value={value || ''} 
                onChange={e => onChange(e.target.value)} 
                className="w-full bg-[#0a0a0a] border border-gray-700 p-2 text-white font-mono text-base outline-none focus:border-[#00f0ff]"
            >
                <option value="">-- SELECTION --</option>
                {options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
        </div>
    );
};

// --- CAMERA COMPONENT ---
const CameraModal = ({ onCapture, onClose }) => {
    const videoRef = useRef(null);
    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
            .then(s => { if(videoRef.current) videoRef.current.srcObject = s; })
            .catch(e => alert("Camera Error: " + e.message));
    }, []);

    const capture = async () => {
        if (!videoRef.current) return;
        const cvs = document.createElement('canvas');
        cvs.width = videoRef.current.videoWidth; cvs.height = videoRef.current.videoHeight;
        cvs.getContext('2d').drawImage(videoRef.current,0,0);
        const raw = cvs.toDataURL('image/jpeg');
        const optimized = await optimizeImage(raw);
        onCapture(optimized);
    };

    return (
        <div className="fixed inset-0 z-[60] bg-black flex flex-col">
            <div className="p-4 bg-black/80 flex justify-between"><span className="text-[#00f0ff]">REC</span><button onClick={onClose}><X color="white"/></button></div>
            <video ref={videoRef} autoPlay playsInline className="flex-1 object-cover" />
            <div className="p-6 flex justify-center bg-black">
                <button onClick={capture} className="w-16 h-16 rounded-full border-4 border-[#00f0ff] flex items-center justify-center">
                    <div className="w-12 h-12 bg-[#00f0ff] rounded-full"></div>
                </button>
            </div>
        </div>
    );
};

// --- PROFILE COMPONENT ---
const WorkerProfile = ({ worker, onSave, onDelete, onClose, lang }) => {
    const t = TRANSLATIONS[lang];
    // Initialize state only once to prevent resets
    const [data, setData] = useState(() => worker || {
        id: crypto.randomUUID(), fullName: '', cinNumber: '', phone: '',
        shoeSize: '42', clothingSize: 'L', bankName: '', rib: '',
        maritalStatus: 'single', spouseName: '', childrenNames: '',
        workCity: '', mission: '', explosivePermitNumber: '', explosivePermitExpiry: '',
        contractType: 'CADEX', contractStartDate: '', hasCar: false, carPlate: '',
        attachments: [], photoUrl: ''
    });
    const [editing, setEditing] = useState(!worker);
    const [camTarget, setCamTarget] = useState(null);

    const update = (k, v) => setData(p => ({ ...p, [k]: v }));

    return (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-0 md:p-4">
            {camTarget && <CameraModal onClose={()=>setCamTarget(null)} onCapture={img => {
                if(camTarget === 'photo') update('photoUrl', img);
                else if(camTarget === 'exp') update('explosivePermitPhotoUrl', img);
                else update('attachments', [...data.attachments, { name: 'DOC_'+Date.now(), data: img }]);
                setCamTarget(null);
            }} />}
            
            <div className="bg-[#020617] w-full max-w-5xl h-full md:h-[90vh] border border-gray-800 flex flex-col relative shadow-2xl">
                <div className="p-4 border-b border-gray-800 flex justify-between bg-[#0a0a0a]">
                    <h2 className="text-white font-bold flex gap-2"><Database color="#00f0ff"/> {worker ? "DOSSIER" : "NOUVEAU"}</h2>
                    <div className="flex gap-2">
                        {worker && <button onClick={()=>setEditing(!editing)} className="p-2 border border-gray-700 text-gray-400">{editing ? <Unlock size={16}/> : <Lock size={16}/>}</button>}
                        <button onClick={onClose}><X color="white"/></button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        {/* PHOTO */}
                        <div className="md:col-span-4">
                            <div className="aspect-[3/4] bg-black border border-gray-700 relative flex items-center justify-center">
                                {data.photoUrl ? <img src={data.photoUrl} className="w-full h-full object-cover"/> : <Camera className="text-gray-700"/>}
                                {editing && <button onClick={()=>setCamTarget('photo')} className="absolute inset-0 bg-black/50 text-[#00f0ff] opacity-0 hover:opacity-100 flex items-center justify-center">PHOTO</button>}
                            </div>
                        </div>

                        {/* FORM */}
                        <div className="md:col-span-8 space-y-6 pb-20">
                            {/* SECTION I */}
                            <div className="border-b border-gray-800 pb-1 mb-2 text-[#00f0ff] font-bold">I. GÉNÉRAL</div>
                            <div className="grid grid-cols-2 gap-4">
                                <InputField label={t.full_name} value={data.fullName} onChange={v=>update('fullName',v)} isEditing={editing} />
                                <InputField label={t.cin} value={data.cinNumber} onChange={v=>update('cinNumber',v)} isEditing={editing} />
                                <InputField label={t.phone} value={data.phone} onChange={v=>update('phone',v)} isEditing={editing} />
                                <SelectField label={t.shoe_size} value={data.shoeSize} options={SHOE_SIZES} onChange={v=>update('shoeSize',v)} isEditing={editing} />
                                <SelectField label={t.clothing_size} value={data.clothingSize} options={CLOTHING_SIZES} onChange={v=>update('clothingSize',v)} isEditing={editing} />
                                <InputField label={t.bank_name} value={data.bankName} onChange={v=>update('bankName',v)} isEditing={editing} />
                                <InputField label={t.rib} value={data.rib} onChange={v=>update('rib',v)} isEditing={editing} />
                            </div>

                            {/* SECTION II */}
                            <div className="border-b border-gray-800 pb-1 mb-2 text-[#00f0ff] font-bold">II. FAMILLE</div>
                            <div className="grid grid-cols-2 gap-4">
                                <SelectField label={t.marital_status} value={data.maritalStatus} options={['single','married','divorced','widowed']} onChange={v=>update('maritalStatus',v)} isEditing={editing} />
                                {data.maritalStatus === 'married' && <>
                                    <InputField label={t.spouse} value={data.spouseName} onChange={v=>update('spouseName',v)} isEditing={editing} />
                                    <InputField label={t.children} value={data.childrenNames} onChange={v=>update('childrenNames',v)} isEditing={editing} />
                                </>}
                            </div>

                            {/* SECTION III */}
                            <div className="border-b border-gray-800 pb-1 mb-2 text-[#00f0ff] font-bold">III. TRAVAIL</div>
                            <div className="grid grid-cols-2 gap-4">
                                <InputField label={t.work_city} value={data.workCity} onChange={v=>update('workCity',v)} isEditing={editing} />
                                <InputField label={t.mission} value={data.mission} onChange={v=>update('mission',v)} isEditing={editing} />
                                <InputField label={t.contract_type} value={data.contractType} onChange={v=>update('contractType',v)} isEditing={editing} />
                                <InputField label={t.start_date} type="date" value={data.contractStartDate} onChange={v=>update('contractStartDate',v)} isEditing={editing} />
                                <div className="col-span-2 border border-gray-800 p-2 bg-black/30">
                                    <div className="text-[#ff003c] text-xs font-bold mb-2">{t.explosives_card}</div>
                                    <div className="flex gap-4">
                                        <div className="flex-1 space-y-2">
                                            <InputField label="Numéro" value={data.explosivePermitNumber} onChange={v=>update('explosivePermitNumber',v)} isEditing={editing} />
                                            <InputField type="date" label="Expiration" value={data.explosivePermitExpiry} onChange={v=>update('explosivePermitExpiry',v)} isEditing={editing} />
                                        </div>
                                        <div className="w-24 h-24 bg-black border border-gray-700 relative">
                                            {data.explosivePermitPhotoUrl && <img src={data.explosivePermitPhotoUrl} className="w-full h-full object-cover"/>}
                                            {editing && <button onClick={()=>setCamTarget('exp')} className="absolute inset-0 bg-black/50 text-white text-[10px] flex items-center justify-center">PHOTO</button>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* SECTION IV */}
                            <div className="border-b border-gray-800 pb-1 mb-2 text-[#00f0ff] font-bold">IV. DOCUMENTS</div>
                            <div className="grid grid-cols-4 gap-4">
                                {data.attachments?.map((a,i) => (
                                    <div key={i} className="aspect-square bg-black border border-gray-700 relative">
                                        <img src={a.data} className="w-full h-full object-cover opacity-50"/>
                                        {editing && <button onClick={()=>{const n=[...data.attachments];n.splice(i,1);update('attachments',n)}} className="absolute top-0 right-0 bg-red-500 p-1"><X size={12} color="white"/></button>}
                                    </div>
                                ))}
                                {editing && <button onClick={()=>setCamTarget('doc')} className="aspect-square border border-dashed border-gray-700 flex items-center justify-center text-gray-500 hover:text-[#00f0ff]"><Plus/></button>}
                            </div>
                        </div>
                    </div>
                </div>

                {editing && <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/90 border-t border-gray-800 flex justify-end gap-4">
                    {worker && <button onClick={()=>{if(confirm(t.confirm_delete)) onDelete(data.id)}} className="px-4 py-2 border border-red-900 text-red-500">SUPPRIMER</button>}
                    <button onClick={()=>onSave(data)} className="px-6 py-2 bg-[#00f0ff] text-black font-bold hover:bg-white">ENREGISTRER</button>
                </div>}
            </div>
        </div>
    );
};

// --- APP ROOT ---
const App = () => {
    const [auth, setAuth] = useState(false);
    const [pass, setPass] = useState('');
    const [workers, setWorkers] = useState([]);
    const [target, setTarget] = useState(null);
    const [settings, setSettings] = useState({lang:'fr'});

    // INITIALIZATION
    useEffect(() => {
        // Safe LocalStorage Load
        try {
            const w = localStorage.getItem('sme_agadir_workers');
            if(w) setWorkers(JSON.parse(w));
        } catch(e) { console.error("Load Error", e); }
        
        // CRITICAL: REMOVE LOADING SCREEN MANUALLY WITH DELAY
        setTimeout(() => {
            const loader = document.getElementById('loading-screen');
            if(loader) {
                loader.style.opacity = '0';
                setTimeout(() => loader.remove(), 500);
            }
        }, 1000);
    }, []);

    const save = (w) => {
        const n = workers.some(x=>x.id===w.id) ? workers.map(x=>x.id===w.id?w:x) : [w,...workers];
        setWorkers(n);
        try {
            localStorage.setItem('sme_agadir_workers', JSON.stringify(n));
        } catch(e) { alert("STORAGE FULL: PLEASE DELETE IMAGES"); }
        setTarget(null);
    };

    const remove = (id) => {
        const n = workers.filter(x=>x.id!==id);
        setWorkers(n);
        localStorage.setItem('sme_agadir_workers', JSON.stringify(n));
        setTarget(null);
    };

    const exportData = () => {
        const blob = new Blob([JSON.stringify(workers)], {type:'application/json'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'backup.json';
        a.click();
    };

    const t = TRANSLATIONS[settings.lang];

    if(!auth) return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
            <div className="relative z-10 w-full max-w-md bg-[#0a0a0a] border border-[#00f0ff]/30 p-8 clip-corner">
                <div className="flex justify-center mb-6"><ShieldCheck size={48} className="text-[#00f0ff]" /></div>
                <h1 className="text-3xl font-bold text-white text-center mb-8 tracking-widest font-tech">SME AGADIR</h1>
                <form onSubmit={e=>{e.preventDefault(); if(pass===INITIAL_PASSWORD) setAuth(true); else alert(t.access_denied);}}>
                    <input type="password" value={pass} onChange={e=>setPass(e.target.value)} className="w-full bg-black border border-gray-700 p-3 text-center text-white mb-6 focus:border-[#00f0ff] outline-none font-mono" placeholder="CODE D'ACCÈS" autoFocus />
                    <button className="w-full bg-[#00f0ff] text-black font-bold py-3 hover:bg-white transition uppercase font-mono">{t.access_btn}</button>
                </form>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen pb-20" dir={settings.lang==='ar'?'rtl':'ltr'}>
            <header className="sticky top-0 z-30 bg-[#020617]/90 border-b border-[#00f0ff]/20 p-4 flex justify-between items-center backdrop-blur">
                <div className="flex items-center gap-2"><Activity className="text-[#00f0ff]"/><h1 className="font-bold text-white tracking-widest font-tech">{t.title}</h1></div>
                <div className="flex gap-2">
                    <button onClick={exportData} className="p-2 border border-gray-700 text-gray-400"><Download size={16}/></button>
                    <button onClick={()=>setTarget({id:crypto.randomUUID()})} className="bg-[#00f0ff] text-black px-4 font-bold text-xs uppercase flex items-center gap-2 hover:bg-white"><Plus size={16}/> {t.add_worker}</button>
                </div>
            </header>

            <div className="container mx-auto p-4 space-y-6">
                <div className="flex gap-4">
                    <div className="bg-black border border-gray-800 p-6 flex-1 relative overflow-hidden">
                        <div className="text-[#00f0ff] text-xs uppercase tracking-widest mb-1">{t.total_personnel}</div>
                        <div className="text-5xl font-bold text-white font-tech">{workers.length.toString().padStart(3,'0')}</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {workers.map(w => (
                        <div key={w.id} onClick={()=>setTarget(w)} className="bg-black/50 border border-gray-800 p-4 flex gap-4 hover:border-[#00f0ff]/50 cursor-pointer group">
                            <div className="w-16 h-20 bg-gray-900 border border-gray-700 shrink-0">
                                {w.photoUrl && <img src={w.photoUrl} className="w-full h-full object-cover grayscale group-hover:grayscale-0"/>}
                            </div>
                            <div className="overflow-hidden">
                                <h3 className="font-bold text-white truncate font-tech group-hover:text-[#00f0ff]">{w.fullName}</h3>
                                <div className="text-xs text-gray-500 font-mono">{w.cinNumber}</div>
                                <span className="text-[10px] border border-[#00f0ff] text-[#00f0ff] px-1 inline-block mt-1">{w.contractType}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {target && <WorkerProfile worker={target.id && !workers.find(x=>x.id===target.id) ? null : target} onSave={save} onDelete={remove} onClose={()=>setTarget(null)} lang={settings.lang} />}
        </div>
    );
};

// --- BOOTSTRAP ---
try {
    const root = createRoot(document.getElementById('root'));
    root.render(<App />);
} catch(e) {
    document.body.innerHTML = '<h1 style="color:red;padding:20px">FATAL ERROR: '+e.message+'</h1>';
}
