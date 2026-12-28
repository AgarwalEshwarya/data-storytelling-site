for(const id of Practice.ids)document.getElementById('plate-'+id).innerHTML=Plates.svg(id);

for(const id of ['dvd','euro','eclipse'])caseArt(document.getElementById('poster-'+id),id);

for(const id of ['pit','bags','sun'])poster(document.getElementById('poster-'+id),id);
