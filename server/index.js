import express from 'express';
import { dir, error } from 'node:console';
import { stat } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path'
import archiver from 'archiver';

const app = express();
app.use(express.urlencoded({ extended: false, limit: '2mb' }));
app.use(express.static(path.resolve('../frontend/dist')))
const PORT = process.env.PORT || 3000;
const ROOT = await fs.realpath(path.resolve(process.env.PHOTOS_DIR || '../photos'));

//path safety check
async function comparePaths(rel){
    const full = await fs.realpath(path.resolve(ROOT, rel));
    if(full !== ROOT && !full.startsWith(ROOT + path.sep)) return null;
    return full;
}

app.get('/api/photos', async(req,res) => {    
    try {
        const entries = await fs.readdir(ROOT, {recursive: true})
        const photos = [];

        for (const entry of entries) {
        const parts = entry.split(path.sep);
        if (parts.length !== 5) continue;
        const [camera, year, month, day, name] = parts;
        const date = `${year}-${month}-${day}`;
        const stats = await fs.lstat(path.join(ROOT, entry))
        if (!stats.isFile()) continue;
        const size = stats.size;
        const photoPath = parts.join('/');
        photos.push({ camera, date, name, size, path: photoPath});
        }

        photos.sort((a,b) => a.camera.localeCompare(b.camera) || b.date.localeCompare(a.date) || b.name.localeCompare(a.name))

        res.json(photos);
    } catch (err){
        console.error(err);
        res.status(500).json({error: 'failed'})
    }
}
)


app.get('/api/list', async(req,res) => {
try{    
    const dir = await comparePaths(String(req.query.path || ''));
    if (!dir) return res.status(400).json({error: 'bad path'});

    const entries = await fs.readdir(dir, {withFileTypes: true})
    const items = entries.map((e) => ({
        name: e.name,
        type: e.isDirectory() ? 'dir' : 'file',
    }))
    res.json(items);
}catch{
    res.status(404).json({error: 'not found'})
}
})

app.get('/api/download', async(req,res) => {
    try {
        const file = await comparePaths(String(req.query.path || ''));
        if (!file) return res.status(400).json({error: 'bad path'});

        const stats = await fs.stat(file);
        if (!stats.isFile()) return res.status(400).json({error: 'not a file'})
        
        res.download(file);
    } catch (error) {
        res.status(404).json({error: 'not found'})
    }
});

app.post('/api/zip', async (req,res) => {
    try {
        console.log("ZIP ROUTE REACHED")
        console.log(req.body.paths)
        const files = JSON.parse(req.body.paths)
        if (!Array.isArray(files)) return res.status(400).json({error:'Expected an array'})

        const valid = [];
        for(const f of files){
            try {
                const file = await comparePaths(String(f))
                if(file == null) continue;
                const stats = await fs.stat(file);
                if (!stats.isFile()) continue;
                valid.push({name: f, file})
            } catch {
                continue;
            }
        }
        if (valid.length === 0) return res.status(400).json({ error: 'nothing to zip' });

        //archiver
        res.attachment('photos.zip');
        const archive = archiver('zip', { store: true });
        archive.on('error', () => res.destroy());
        res.on('close', () => archive.abort());
        archive.pipe(res);

        for (const v of valid) {
        archive.file(v.file, { name: v.name });
        }
        await archive.finalize();
    } catch {
        if (!res.headersSent) res.status(400).json({ error: 'bad request' });
        else res.destroy();
    }
})
 

app.listen(PORT, '127.0.0.1', () => {console.log(`listening on  http://127.0.0.1:${PORT}`)});
