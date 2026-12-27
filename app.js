
(function(){
 const cfg=window.APPNOVA_CONFIG||{};
 const ready=cfg.supabaseUrl&&cfg.supabaseAnonKey&&!cfg.supabaseUrl.includes("PASTE_")&&!cfg.supabaseAnonKey.includes("PASTE_");
 const $=id=>document.getElementById(id);

 $("year").textContent=new Date().getFullYear();

 if(!ready){
  $("downloadNote").textContent="Website setup is not complete yet.";
  return;
 }

 const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);

 db.from("app_settings").select("*").eq("id",1).maybeSingle().then(({data,error})=>{
  if(error||!data){
   $("downloadNote").textContent="App information is temporarily unavailable.";
   return;
  }

  $("appName").textContent=data.app_name||"AppNova App";

  const icon=$("appIcon");
  if(data.app_icon_url){
   const img=document.createElement("img");
   img.src=data.app_icon_url;
   img.alt=(data.app_name||"App")+" icon";
   img.style.width="100%";
   img.style.height="100%";
   img.style.objectFit="cover";
   img.style.borderRadius="inherit";
   icon.replaceChildren(img);
  }else{
   icon.textContent=(data.app_name||"A").trim().charAt(0).toUpperCase();
  }

  $("tagline").textContent=data.tagline||"";
  $("description").textContent=data.description||"";
  $("developer").textContent=data.developer_name||"";
  $("version").textContent=data.version||"—";
  $("size").textContent=data.apk_size||"—";
  $("updated").textContent=data.updated_date||"—";

  $("releaseTitle").textContent=data.release_title||"Latest update";
  $("releaseNotes").textContent=data.release_notes||"";

  const contact=$("contact");

  if(data.contact_email){
   contact.textContent=data.contact_email;
   contact.href="mailto:"+data.contact_email;
  }else{
   contact.textContent="Not provided";
   contact.removeAttribute("href");
  }

  const features=$("features");
  features.replaceChildren();

  (data.features||[]).forEach(v=>{
   const el=document.createElement("div");
   el.className="feature";
   el.textContent=v;
   features.append(el);
  });

  const shots=$("screenshots");
  shots.replaceChildren();

  (data.screenshots||[]).forEach(url=>{
   const img=document.createElement("img");
   img.src=url;
   img.alt="App screenshot";
   img.loading="lazy";
   shots.append(img);
  });

  if(!(data.screenshots||[]).length){
   shots.textContent="No screenshots published yet.";
  }

  if(data.apk_url){
   const b=$("downloadButton");
   b.href=data.apk_url;
   b.classList.remove("disabled");
   b.removeAttribute("aria-disabled");
   b.setAttribute("download","");
   $("downloadNote").textContent="Download the latest APK. Android may ask you to confirm installation.";
  }
 });
})();
