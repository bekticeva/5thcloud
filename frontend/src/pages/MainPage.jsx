import { useState, useEffect } from 'react'
import Folder from '../components/Folder.jsx'
import { useSearchParams } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import "../index.css";

function MainPage() {
  const [items, setItems] = useState([]) //lists everything in the main folder
  const [searchParams] = useSearchParams();
  const folder = searchParams.get("path") || "";

  console.log(items)

  useEffect(() => {
    fetch(`/api/list?path=${encodeURIComponent(folder)}`)
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
  }, [folder])

  return (
    <div>
      <h1>5thCloud</h1>

        <div className="bcrumb" >
        <Breadcrumbs folder={folder}/>
        </div>
        <Folder name={folder || ""} items={items}/>

    </div>
  )
}

export default MainPage