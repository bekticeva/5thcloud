import { useEffect } from "react";
import { useState } from "react"

export default function PhotosPage (){

    const [photos, setPhotos] = useState([]);
    const [selected, setSelected] = useState("all")
    const [mode, setMode] = useState("all");

    useEffect(() => {
        fetch(`/api/photos`)
            .then((res) => res.json())
            .then((data) => setPhotos(Array.isArray(data) ? data : []))
    },[])

    let visible = photos;
    if (selected !== "all") visible = photos.filter((p) => p.camera === selected);

    const modeList = ["all", "day", "month"];
    function groupKey(photo,mode){
        if(mode=="month") return photo.date.slice(0,7)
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

    return(
        <div>
            <button style={{ fontWeight: selected === "all" ? "bold" : "normal" }} onClick={() => setSelected("all")} >
                all
            </button>

            {cameraList.map((c)=>(
                <button 
                key={c} 
                style={{ fontWeight: selected === c ? "bold" : "normal" }}
                onClick={() => setSelected(c)}>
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

            {
                Object.entries(groups).map(([camera,days])=>(
                    <section key={camera}>
                    <h2>{camera}</h2>
                    {
                        Object.entries(days).map(([date,items]) =>(
                            <div key={date}>
                                {mode !== "all" && <h3>{date}</h3>}
                                {items.map((photo) => (
                                    <div key={photo.path}>{photo.name}</div>
                                ))}
                            </div>
                        ))
                    }
                    </section>
                ))
            }
        </div>
    )
}