"""Observe the real street camera and floating landmark labels without moving either."""

def start_projection(page):
    page.evaluate("""async()=>{
      const T=await import('three');
      const proto=T.PerspectiveCamera.prototype,original=proto.updateMatrixWorld;
      proto.updateMatrixWorld=function(...args){
        const value=original.apply(this,args);
        if(this.far>=300&&this.near===.08){
          window.streetCameraCopy={
            eye:this.position.toArray(),fov:this.fov,aspect:this.aspect,
            matrix:new T.Matrix4().multiplyMatrices(this.projectionMatrix,this.matrixWorldInverse).toArray()
          };
        }
        return value;
      };
    }""")

def current_projection(page):
    data=page.evaluate("""()=>{
      const rect=node=>{
        const {x,y,width,height}=node.getBoundingClientRect();
        return [x,y,x+width,y+height];
      };
      const labels=[...document.querySelectorAll('.sky-tag:not([hidden]), #nearby-map:not([hidden])')]
        .filter(el=>el.getClientRects().length>0)
        .map(el=>[el.dataset.id||el.id,rect(el)]);
      return {camera:window.streetCameraCopy,viewport:rect(document.querySelector('#world')),labels};
    }""")
    assert len(data['camera']['matrix'])==16
    return data
