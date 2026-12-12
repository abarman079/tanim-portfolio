// Offline artwork tool. g++ -O3 -std=c++17 -fopenmp optics.cpp -o optics
// optics <form 0..3> <width> <supersampling> <raw RGBA destination>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
using namespace std;
constexpr double pi=3.141592653589793;
struct V {
 double x,y,z;
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator*(double a)const{return {x*a,y*a,z*a};}
 V operator*(V a)const{return {x*a.x,y*a.y,z*a.z};}
 double dot(V a)const{return x*a.x+y*a.y+z*a.z;}
 V cross(V a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 V unit()const{return *this*(1./sqrt(dot(*this)+1e-27));}
 V rz(double a) const{return {x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z};}
 V rx(double a) const{return {x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)};}
 V ry(double a) const{return {x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a)};}
};
double sat(double x){return clamp(x,0.,1.);}
double sp(double x,double p){return copysign(pow(abs(x),p),x);}
double gg(double x,double w){return exp(-x*x/(w*w));}
int form;
V path(double a){
 if(form==3)return V{sin(a)+2*sin(2*a),cos(a)-2*cos(2*a),-sin(3*a)}*.35;
 return {cos(a)*(1+.09*sin(3*a)),sin(a)*(.94+.065*sin(3*a)),.235*sin(2*a-.4)};
}
V surface(double a,double b,int layer){
 if(form==1||form==2){
  double d=(layer-8.)/8.,r= form==1?sqrt(1.-.82*d*d):1.;
  double outer=.78+.44*sp(cos(b),.38),w=.026*sp(sin(b),.43);
  if(form==1)return V{outer*r*cos(a),outer*r*sin(a),d*.96+w}.ry(.99).rz(.63);
  double x=sp(cos(a),.19),y=sp(sin(a),.19);
  return V{x*outer*.89,y*outer*.89,w+d*.94}.rz(d*.76).rx(-.47).ry(.87).rz(-.13);
 }
 V p=path(a),t=(path(a+.0001)-path(a-.0001)).unit(),u=t.cross({0,0,1}).unit(),v=t.cross(u);
 double twist=a*1.5+.32*sin(2*a+.2)+.38;
 double ripple=1+.0029*cos(56*b);
 double h=.565*(1+.13*cos(a*3-.4)),w=.312;
 if(form==3){twist=a*2;w=.207;h=.316;ripple=1+.003*cos(44*b);}
 V cross=V{h*sp(cos(b),.72),w*sp(sin(b),.72),0}.rz(twist)*ripple;
 V pt=p+u*cross.x+v*cross.y;
 return form==3?pt.rx(.38).rz(-.41):pt.rx(.71).rz(.68);
}
struct Vert{V p,n;};
struct Hit{double t=99;V n;};
vector<Vert> mesh;
struct Box{V lo={9,9,9},hi={-9,-9,-9};int l=-1,r,i,j;
 void fit(V v){lo={min(lo.x,v.x),min(lo.y,v.y),min(lo.z,v.z)};hi={max(hi.x,v.x),max(hi.y,v.y),max(hi.z,v.z)};}
 bool inside(V o,V id,double t)const{
  V a=(lo-o)*id,b=(hi-o)*id;
  return max(max(min(a.x,b.x),min(a.y,b.y)),max(0.,min(a.z,b.z)))<=min(min(max(a.x,b.x),max(a.y,b.y)),min(t,max(a.z,b.z)));
 }
};
vector<Box> boxes;
vector<int> roots;
int U,B;
int build(int i,int j,int w,int h){
 Box box;
 if(w>2||h>2){
  if(w>=h){box.l=build(i,j,w/2,h);box.r=build(i+w/2,j,w/2,h);}
  else{box.l=build(i,j,w,h/2);box.r=build(i,j+h/2,w,h/2);}
  for(int k:{box.l,box.r}){box.fit(boxes[k].lo);box.fit(boxes[k].hi);}
 }else{
  box.i=i;box.j=j;
  for(int x=0;x<=2;x++)for(int y=0;y<=2;y++)box.fit(mesh[(i+x)*(B+1)+j+y].p);
 }
 boxes.push_back(box);return int(boxes.size())-1;
}
void intersect(const Vert&a,const Vert&b,const Vert&c,V o,V d,Hit&hit){
 V ab=b.p-a.p,ac=c.p-a.p,h=d.cross(ac),s=o-a.p;
 double det=ab.dot(h);if(abs(det)<1e-15)return;
 double u=s.dot(h)/det;if(u<0||u>1)return;
 V q=s.cross(ab);double v=d.dot(q)/det;if(v<0||u+v>1)return;
 double t=ac.dot(q)/det;
 if(t>.00002&&t<hit.t){hit.t=t;hit.n=(a.n*(1-u-v)+b.n*u+c.n*v).unit();}
}
void visit(int k,V o,V d,V id,Hit&hit){
 const Box&b=boxes[k];if(!b.inside(o,id,hit.t))return;
 if(b.l>=0){visit(b.l,o,d,id,hit);visit(b.r,o,d,id,hit);return;}
 for(int i=b.i;i<b.i+2;i++)for(int j=b.j;j<b.j+2;j++){
  int a=i*(B+1)+j;
  intersect(mesh[a],mesh[a+1],mesh[a+B+1],o,d,hit);
  intersect(mesh[a+1],mesh[a+B+1],mesh[a+B+2],o,d,hit);
 }
}
V light(V d,V p){
 d=(d+p*.26).unit();
 double a=d.x,b=d.y,c=d.z;
 double l=gg(a+.57+.26*b,.19)*sat(3*c)*.75+
  gg(a+.51+.27*b,.034)*sat(c*6)*2.1+gg(b-.82+.18*a,.07)*1.65+
  gg(b-.87+.18*a,.012)*3.+gg(b+.65-.36*a,.014)*sat(5*a)*2.4+
  gg(a-.8,.053)*sat(b*5)*1.85+gg(b+.96,.14)*.4;
 double f=gg(c+.62,.28)*1.4+gg(b-.48+.5*a,.14)*.8+gg(a+.85,.065);
 return V{1,.9,.85}*l+V{1,.08,.045}*f+V{.009,.004,.004};
}
V trace(V o,V d,int depth,bool inside,bool&alpha){
 Hit hit; V id={1/(d.x+1e-20),1/(d.y+1e-20),1/(d.z+1e-20)};
 for(int i:roots)visit(i,o,d,id,hit);
 if(hit.t==99)return light(d,o);
 alpha=true;
 V p=o+d*hit.t,n=hit.n;
 if(n.dot(d)>0)n=n*(-1);
 double co=-n.dot(d),ior=inside?1.48:1/1.48,k=1-ior*ior*(1-co*co);
 V r=d+n*(2*co);
 double F=.045+.955*pow(1-co,4);
 V spec=light(r,p);
 V through{};
 if(depth<4){
  V next=k<0?r:d*ior+n*(ior*co-sqrt(k));
  through=trace(p,next,depth+1,k<0?inside:!inside,alpha);
 }
 double m=pow(.5+.5*n.dot(V{-.55,.74,.38}.unit()),3.);
 V out=spec*(.13+F*.88)+through*(1-F)*.77+V{.14,.006,.002}*m;
 if(inside){
  double t=hit.t;
  V filter={exp(-.72*t),exp(-8*t),exp(-13*t)};
  double fire=.015+1.37*gg(p.y-.48*p.x-.48,.32)+1.15*gg(p.x+.89,.24)+.8*gg(p.y+.98,.27);
  out=out*filter+V{1,.035,.009}*((1-exp(-3.2*t))*fire*(.45+m));
 }
 return out;
}
int main(int argc,char**argv){
 if(argc!=5)return 1;
 form=atoi(argv[1]);int size=atoi(argv[2]),samples=atoi(argv[3]);
 int layers=(form==1||form==2)?17:1;
 U=layers==1?512:256;B=layers==1?1024:32;
 for(int l=0;l<layers;l++){
  for(int i=0;i<=U;i++)for(int j=0;j<=B;j++){
   double a=2*pi*i/U,b=2*pi*j/B,e=.00001;
   V n=(surface(a+e,b,l)-surface(a-e,b,l)).cross(surface(a,b+e,l)-surface(a,b-e,l)).unit();
   mesh.push_back({surface(a,b,l),n});
  }
  roots.push_back(build(l*(U+1),0,U,B));
 }
 Box b;for(int k:roots){b.fit(boxes[k].lo);b.fit(boxes[k].hi);}
 V ctr=(b.lo+b.hi)*.5,ext=b.hi-b.lo;
 double scale=max(ext.x,ext.y)*1.035;
 vector<unsigned char> img(size*size*4);
 #pragma omp parallel for schedule(dynamic,4) num_threads(8)
 for(int y=0;y<size;y++)for(int x=0;x<size;x++){
  V sum{};int count=0;
  for(int j=0;j<samples;j++)for(int i=0;i<samples;i++){
   double a=((x+(i+.5)/samples)/size-.5)*scale,b=(.5-(y+(j+.5)/samples)/size)*scale;
   bool alpha=false;V c=trace(ctr+V{a,b,5},{0,0,-1},0,false,alpha);
   if(alpha){sum=sum+c;count++;}
  }
  if(!count)continue;
  V c=sum*(1./count);
  auto tone=[](double x){return pow(sat(1-exp(-x*1.43)),.90);};
  V rgb={tone(c.x),tone(c.y),tone(c.z)};
  if(form==0||form==3)rgb={rgb.x*1.07,rgb.y+.165*rgb.x*rgb.x,rgb.z+.098*rgb.x*rgb.x};
  if(form==1)rgb={.16*rgb.x+.92*rgb.z,.85*rgb.x+.22*rgb.y,.70*rgb.x+.34*rgb.y};
  if(form==2)rgb={rgb.x*.75+.31*rgb.y,rgb.x*.66+.35*rgb.y,rgb.x*.60+.40*rgb.y};
  int q=(y*size+x)*4;
  img[q]=sat(rgb.x)*255;img[q+1]=sat(rgb.y)*255;img[q+2]=sat(rgb.z)*255;img[q+3]=255*count/(samples*samples);
 }
 FILE*file=fopen(argv[4],"wb");fwrite(img.data(),1,img.size(),file);fclose(file);
}
