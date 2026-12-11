import { useEffect } from "react";
import { useState } from "react"

export default function PhotosPage (){

    const [photos, setPhotos] = useState([]);
    const [camera, setCamera] = useState("all")
    const [mode, setMode] = useState("all");
    const [selected, setSelected] = useState([]);
    const [selecting, setSelecting] = useState(false);

    useEffect(() => {
        fetch(`/api/photos`)
            .then((res) => res.json())
            .then((data) => setPhotos(Array.isArray(data) ? data : []))
    },[])

    let visible = photos;
    if (camera !== "all") visible = photos.filter((p) => p.camera === camera);

    const modeList = ["all", "day", "month"];
    function groupKey(photo,mode){ //*** handles the number of groups
        if(mode=="month") return photo.date.slice(0,7);
        if(mode == "all") return "all"
        return photo.date
    }

    const groups = {}; //{ "nikon-d3500": { "2026-11-17": [photo1;photo2] } }
    for (const photo of visible) {
        const key = groupKey(photo,mode)
        if(!groups[photo.camera]) groups[photo.camera] = {}; //if this camera doesnt exist create a container for it
        if (!groups[photo.camera][key]) groups[photo.camera][key] = []; //if this date for this camera doesnt exist create a container list for it
        groups[photo.camera][key].push(photo);
    }

    const cameraList = [...new Set(photos.map((p)=>p.camera))]
    console.log(cameraList)

    function toggle(path){
        if(!selected.includes(path)){ setSelected([...selected, path])}
        else {setSelected(selected.filter((p) => p !== path))}
    }

    function toggleSelecting(){
        if (selecting) setSelected([]);
        setSelecting(!selecting);
    }

    function toggleGroup(paths,allSelected){
        if(allSelected){
            setSelected([... selected.filter((p) => !paths.includes(p))])
        }else {setSelected([... new Set([...selected, ...paths])])}
    }

    console.log(selected)

    return(
        <div>
            <button style={{ fontWeight: camera === "all" ? "bold" : "normal" }} onClick={() => setCamera("all")} >
                all
            </button>

            {cameraList.map((c)=>(
                <button 
                key={c} 
                style={{ fontWeight: camera === c ? "bold" : "normal" }}
                onClick={() => setCamera(c)}>
                    {c}
                </button>
            ))}

            {modeList.map((m) =>(
                <button 
                key={m} 
                style={{ fontWeight: mode === m ? "bold" : "normal" }}
                onClick={() => setMode(m)}
                >
                    {m}
                </button>
            ))}

            <button onClick={() => toggleSelecting()} >
                {selecting ? "Cancel" : "Select"}
            </button>

            {selecting && selected.length > 0 && (
                <button onClick={() => console.log("download started " + selected)} >Download selected ({selected.length})</button>
            )}

            {
                Object.entries(groups).map(([camera,days])=>(
                    <section key={camera}>
                    <h2>{camera}</h2>
                    {
                        Object.entries(days).map(([date,items]) =>{
                            const groupPaths = items.map((p) => p.path);
                            const allSelected = items.every((p) => selected.includes(p.path));
                            return(<div key={date}>
                                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                    {selecting && (
                                        <input type="checkbox"
                                        checked ={allSelected}
                                        onChange={() => toggleGroup(groupPaths,allSelected)} />
                                    )}
                                    {mode !== "all" && <h3>{date}</h3>}
                                </div>
                                    {items.map((photo) => (
                                        <div key={photo.path}>
                                            {selecting && (<input type="checkbox" checked={selected.includes(photo.path)} onChange={() => toggle(photo.path) }/>)}
                                            {photo.name}
                                        </div>
                                    ))}
                                </div>)
                        })
                    }
                    </section>
                ))
            }
        </div>
    )
}