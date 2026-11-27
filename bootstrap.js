const fs=require('fs/promises'),path=require('path');
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
async function bootstrapForCourse(bytes,courseId){
  if(!Number.isInteger(courseId)||courseId<0||courseId>31)throw Error('Unknown track course ID');
  const data=bytes?Buffer.from(bytes):await fs.readFile(path.join(__dirname,'bootstrap-template.rkg'));
  if(data.length<136||data.subarray(0,4).toString()!=='RKGD')throw Error('Invalid bootstrap RKG');
  data[7]=(courseId<<2)|(data[7]&3);
  data.writeUInt32BE(crc32(data.subarray(0,-4)),data.length-4);
  return data;
}
module.exports={bootstrapForCourse,crc32};
