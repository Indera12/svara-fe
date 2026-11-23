// Shared sRGB / linear-light conversion for grading and source calibration.
export const linearChannel=Float32Array.from({length:256},(_,n)=>{
 const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
});
