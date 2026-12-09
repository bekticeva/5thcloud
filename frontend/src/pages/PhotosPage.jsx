import { useEffect } from "react";
import { useState } from "react"

export default function PhotosPage (){

    const [photos, setPhotos] = useState([]);

    useEffect(() => {
        fetch(`/api/photos`)
            .then((res) => res.json())
            .then((data) => setPhotos(Array.isArray(data) ? data : []))
    },[])

    return(
        <div>
            {photos.map((photo) => (
                <div key={photo.path}>{photo.camera}</div>
            ))
            }
        </div>
    )
}