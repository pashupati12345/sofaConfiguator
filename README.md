# Sofa Configurator - GLB Part Based Starter

This project is a **real-project starter** for a sofa configurator built with:
- Node.js + Express
- Sequelize + MySQL
- React + Vite
- React Three Fiber + Drei

## What this version supports
- Multiple products in admin
- Create product first, then upload one **GLB per part**
- Part-wise materials and default materials
- Client side assembled sofa from separate GLB files
- Rotate / zoom / focus / part-only view
- Save customer selection snapshot

## Important truth
This zip is built for the **GLB-per-part architecture** your sir asked for.
The final visual result depends on your uploaded GLB files.
For the sofa to assemble correctly, part GLBs should either:
1. already share the same origin/alignment, or
2. be adjusted from admin using the transform fields

## Run
### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Recommended admin flow
1. Create product
2. Select product in admin dropdown
3. Upload GLB for each part
4. Upload preview image if desired
5. Assign materials
6. Set default material
7. Open client page and test
