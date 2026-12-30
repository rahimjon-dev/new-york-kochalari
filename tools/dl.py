import sys,time,json,concurrent.futures as cf
import pyarrow.fs as fs, pyarrow.parquet as pq, pyarrow.compute as pc
import shapely, shapely.wkb
th,ty=sys.argv[1:3]; X0,Y0,X1,Y1=71.92,40.26,72.04,40.34
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',connect_timeout=20,request_timeout=40)
p=f'overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/'
files=[f for f in s3.get_file_info(fs.FileSelector(p)) if f.size]
t=time.time()
def one(f):
    for a in range(3):
        try:
            pf=pq.ParquetFile(s3.open_input_file(f.path)); md=pf.metadata; names={md.row_group(0).column(i).path_in_schema:i for i in range(md.num_columns)}; I=[names['bbox.'+k] for k in('xmin','xmax','ymin','ymax')]; out=[]
            for g in range(md.num_row_groups):
                r=md.row_group(g); s=[r.column(i).statistics for i in I]
                if s[0].min>X1 or s[1].max<X0 or s[2].min>Y1 or s[3].max<Y0: continue
                tb=pf.read_row_group(g); b=tb['bbox'].combine_chunks()
                m=pc.and_(pc.and_(pc.less(b.field('xmin'),X1),pc.greater(b.field('xmax'),X0)),pc.and_(pc.less(b.field('ymin'),Y1),pc.greater(b.field('ymax'),Y0)))
                tb=tb.filter(m)
                if tb.num_rows: out+=tb.to_pylist()
            return out
        except Exception as e: err=e
    print('XATO',f.path[-30:],err); return []
n=0
with cf.ThreadPoolExecutor(24) as ex, open(ty+'.gj','w') as o:
    for rows in ex.map(one,files):
        for r in rows:
            g=shapely.wkb.loads(r.pop('geometry')); r.pop('bbox',None); o.write(json.dumps({'g':shapely.geometry.mapping(g),'p':r},ensure_ascii=False,default=str)+'\n'); n+=1
print(ty,'fayl',len(files),'topildi',n,round(time.time()-t),'s')
