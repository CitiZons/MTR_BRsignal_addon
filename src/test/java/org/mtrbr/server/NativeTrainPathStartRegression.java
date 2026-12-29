package org.mtrbr.server;

import org.mtr.core.data.*;
import org.mtr.core.path.*;
import org.mtr.core.tool.Angle;
import org.mtr.libraries.it.unimi.dsi.fastutil.objects.*;
import java.lang.reflect.*;
import java.util.*;

public final class NativeTrainPathStartRegression {
  private static final Field TEMP=field(PathFinder.class,"tempData"), BEST=field(PathFinder.class,"data"), TIME=field(PathFinder.class,"totalTime");
  private static final Method FIND=method(PathFinder.class,"findPath"), TICK=method(SidingPathFinder.class,"tick",long.class);
  static Field field(Class<?> c,String name){try{var f=c.getDeclaredField(name);f.setAccessible(true);return f;}catch(Exception e){throw new RuntimeException(e);}}
  static Method method(Class<?> c,String name,Class<?>... types){try{var m=c.getDeclaredMethod(name,types);m.setAccessible(true);return m;}catch(Exception e){throw new RuntimeException(e);}}
  static void require(boolean b,String s){if(!b)throw new AssertionError(s);}
  static List<?> complete(PathFinder<?> f)throws Exception{for(int n=0;n<3000;n++){var result=(List<?>)FIND.invoke(f);if(result!=null)return result;}throw new AssertionError("Search did not finish");}
  static Object start(PathFinder<?> f)throws Exception{return ((List<?>)TEMP.get(f)).get(0);}
  static Object node(Object connection)throws Exception{var f=connection.getClass().getField("node");f.setAccessible(true);return f.get(connection);}
  static Position pos(Object connection)throws Exception{Object n=node(connection);return (Position)field(n.getClass(),"position").get(n);}
  static Position at(int x){return new Position(x,0,0);}
  static class Graph {
    final Data data=new Data(){}; final TransportMode mode;
    Graph(TransportMode mode){this.mode=mode;}
    Angle angle(Position a,Position b){return a.getX()<b.getX()?Angle.E:Angle.W;}
    Rail connect(Position a,Position b,long ab,long ba){return add(Rail.newRail(a,angle(a,b),b,angle(b,a),Rail.Shape.QUADRATIC,0,new ObjectArrayList<>(),ab,ba,false,false,true,false,true,mode),a,b);}
    Rail add(Rail rail,Position a,Position b){require(rail.isValid(),"Invalid fixture rail "+a+" -> "+b);data.positionsToRail.computeIfAbsent(a,k->new Object2ObjectOpenHashMap<>()).put(b,rail);data.positionsToRail.computeIfAbsent(b,k->new Object2ObjectOpenHashMap<>()).put(a,rail);return rail;}
    Siding siding(Position a,Position b){add(Rail.newSidingRail(a,angle(a,b),b,angle(b,a),Rail.Shape.QUADRATIC,0,new ObjectArrayList<>(),mode),a,b);return new Siding(a,b,Math.abs(a.getX()-b.getX()),mode,data);}
    Platform platform(Position a,Position b){add(Rail.newPlatformRail(a,angle(a,b),b,angle(b,a),Rail.Shape.QUADRATIC,0,new ObjectArrayList<>(),mode),a,b);return new Platform(a,b,mode,data);}
    Rail turnback(Position a,Position b){return add(Rail.newTurnBackRail(a,angle(a,b),b,angle(b,a),Rail.Shape.QUADRATIC,0,new ObjectArrayList<>(),mode),a,b);}
  }
  @SuppressWarnings({"rawtypes","unchecked"})
  static SidingPathFinder finder(Graph g,SavedRailBase from,SavedRailBase to,int stop){return new SidingPathFinder(g.data,from,to,stop);}
  record Result(List<Position> unpadded,List<PathData> path,long elapsed,boolean lostStart){}
  @SuppressWarnings("unchecked") static Result leg(Graph g,SavedRailBase<?,?> from,SavedRailBase<?,?> to,int stop,boolean patch)throws Exception{
    var f=finder(g,from,to,stop); Object sentinel=start(f); List<?> raw=complete(f); long cost=TIME.getLong(f); var before=new ArrayList<Position>();for(Object entry:raw)before.add(pos(entry));
    boolean lost=!raw.isEmpty()&&raw.get(0)!=sentinel;
    if(patch&&g.mode==TransportMode.TRAIN){NativeTrainPathStartRepair.restore(raw,sentinel);int n=raw.size();NativeTrainPathStartRepair.restore(raw,sentinel);require(raw.size()==n,"Start restoration must be idempotent");if(!raw.isEmpty())require(raw.get(0)==sentinel,"Final candidate starts at original identity");}
    require(cost==TIME.getLong(f),"Candidate cost changed");
    var paths=(List<PathData>)TICK.invoke(f,0L);require(paths!=null,"Completed path cannot be null");return new Result(before,List.copyOf(paths),cost,lost);
  }
  static Position from(PathData p){return p.reversePositions?p.getOrderedPosition2():p.getOrderedPosition1();}
  static Position to(PathData p){return p.reversePositions?p.getOrderedPosition1():p.getOrderedPosition2();}
  static boolean directed(PathData p){return p.getRail().getSpeedLimitMetersPerMillisecond(from(p))>0;}
  static void continuous(List<PathData> path){for(int i=0;i<path.size();i++){require(directed(path.get(i)),"Invalid one-way edge "+i+" "+from(path.get(i))+" to "+to(path.get(i)));if(i>0)require(to(path.get(i-1)).equals(from(path.get(i))),"Disconnected path at "+i);}}
  static void exact(List<PathData> a,List<PathData>b){require(a.size()==b.size(),"Path size changed");for(int i=0;i<a.size();i++){var x=a.get(i);var y=b.get(i);require(x.isSameRail(y)&&x.getSavedRailBaseId()==y.getSavedRailBaseId()&&x.getDwellTime()==y.getDwellTime()&&x.getStopIndex()==y.getStopIndex(),"Path changed at "+i);}}
  // Same native path-searcher and costs; the initial synthetic node is not part of subsequent candidates.
  static class FourNode extends PathFinder<String> {
    static class Edge extends ConnectionDetails<String>{Edge(String node,long duration){super(node,duration,0,0);}}
    FourNode(){super("S","T");}
    @Override protected ObjectArrayList<ConnectionDetails<String>> getConnections(long time,String p,Long previous){
      var result=new ObjectArrayList<ConnectionDetails<String>>();
      switch(p){case "S" -> {result.add(new Edge("A",10));result.add(new Edge("B",1));} case "A" -> result.add(new Edge("T",100)); case "B" -> result.add(new Edge("T",2));}
      return result;
    }
    @Override protected long getWeightFromEndNode(String p){return switch(p){case "S" -> 100;case "B" -> 95;default -> 0;};}
  }
  static List<Object> nodes(List<?> list)throws Exception{var result=new ArrayList<Object>();for(Object step:list)result.add(node(step));return result;}
  static void fourNode()throws Exception{
    var f=new FourNode();var sentinel=start(f);var raw=complete(f);long cost=TIME.getLong(f);
    require(nodes(raw).equals(List.of("B","T"))&&cost==3,"Native better candidate lacks the start");
    NativeTrainPathStartRepair.restore(raw,sentinel);
    require(nodes(raw).equals(List.of("S","B","T"))&&TIME.getLong(f)==cost,"Restored start, route and cost retained");
    NativeTrainPathStartRepair.restore(raw,sentinel);
    require(nodes(raw).equals(List.of("S","B","T")),"Original sentinel must not duplicate");
    System.out.println("FOUR NODE PASS: improved candidate's original start restored without changing search cost");
  }
  static void oneWay()throws Exception{
    Position s=at(1000),s2=at(990),b=at(1020),a=at(1080),t=at(1100),t2=at(1120);
    var g=new Graph(TransportMode.TRAIN);var start=g.siding(s,s2);var end=g.platform(t,t2);
    g.connect(s,a,120,0);g.connect(a,t,5,0);g.connect(s2,b,0,80);g.connect(s,b,60,0);g.connect(b,t,120,0);
    Position fallback=g.data.positionsToRail.get(b).keySet().stream().filter(start::containsPos).findFirst().orElseThrow();
    require(s2.equals(fallback),"Fixture must prefer wrong endpoint in native padding");
    var vanilla=leg(g,start,end,-1,false);var fixed=leg(g,start,end,-1,true);
    require(vanilla.lostStart&&vanilla.path.stream().anyMatch(q->!directed(q)),"Native padding should reproduce the wrong-direction edge");
    require(vanilla.unpadded.equals(fixed.unpadded)&&vanilla.elapsed==fixed.elapsed,"Search result changed before repair");
    continuous(fixed.path);require(fixed.path.stream().anyMatch(q->from(q).equals(s)&&to(q).equals(b)),"Exact searched first edge must be restored");
    require(fixed.path.get(fixed.path.size()-1).getSavedRailBaseId()==end.getId(),"End stop lost");
    System.out.println("ONE-WAY PASS: native padding chose forbidden S2->B, repair retained actual S->B; cost="+fixed.elapsed);
  }
  static void noPath()throws Exception{
    var g=new Graph(TransportMode.TRAIN);var a=g.siding(at(0),at(-20));var b=g.platform(at(100),at(120));var fixed=leg(g,a,b,0,true);
    require(fixed.path.isEmpty()&&fixed.unpadded.isEmpty(),"No path must remain empty");
    var empty=new ArrayList<>();NativeTrainPathStartRepair.restore(empty,new Object());require(empty.isEmpty(),"No-path injected an edge");
    System.out.println("NO PATH PASS: native search completes, output empty");
  }
  static void equalCostAndOtherMode()throws Exception{
    for(var mode:List.of(TransportMode.TRAIN,TransportMode.BOAT)){
      var g=new Graph(mode);var s=g.siding(at(0),at(-20));var t=g.platform(at(100),at(120));g.connect(at(0),at(30),80,0);g.connect(at(30),at(100),80,0);g.connect(at(0),at(70),80,0);g.connect(at(70),at(100),80,0);
      var vanilla=leg(g,s,t,-1,false);var fixed=leg(g,s,t,-1,true);continuous(fixed.path);exact(vanilla.path,fixed.path);require(vanilla.elapsed==fixed.elapsed,"Cost/tie choice changed");
      if(mode!=TransportMode.TRAIN)require(vanilla.unpadded.equals(fixed.unpadded),"Non-TRAIN changed");
      System.out.println("EQUAL COST PASS mode="+mode+" cost="+fixed.elapsed+", same native tie choice");
    }
  }
  static void turnback()throws Exception{
    var g=new Graph(TransportMode.TRAIN);var s=g.siding(at(0),at(-20));var t=g.platform(at(5),at(2));g.connect(at(0),at(10),80,80);g.turnback(at(10),at(20));g.connect(at(10),at(5),80,80);
    var fixed=leg(g,s,t,4,true);continuous(fixed.path);boolean explicit=false;for(int i=0;i<fixed.path.size()-1;i++){var x=fixed.path.get(i);if(x.isOppositeRail(fixed.path.get(i+1))){require(x.getRail().canTurnBack()&&x.getDwellTime()==1&&x.getSavedRailBaseId()==0&&x.getStopIndex()==4,"Native turnback marker changed");explicit=true;}}
    require(explicit,"Expected turnback edge and its reverse");require(fixed.path.get(fixed.path.size()-1).getStopIndex()==5,"Destination index changed");System.out.println("CYCLE/TURNBACK PASS: reverse rail retained, positive intermediate dwell and final occurrence intact");
  }
  static void repeated()throws Exception{
    var g=new Graph(TransportMode.TRAIN);var s=g.siding(at(-30),at(-40));var a=g.platform(at(0),at(10));var b=g.platform(at(50),at(60));g.connect(at(-30),at(0),80,80);g.connect(at(10),at(50),80,80);
    var all=new ObjectArrayList<PathData>();
    for(var result:List.of(leg(g,s,a,-1,true),leg(g,a,b,0,true),leg(g,b,a,1,true))){var next=new ObjectArrayList<>(result.path);if(SidingPathFinder.overlappingPaths(all,next))next.remove(0);all.addAll(next);}
    continuous(all);var ids=all.stream().filter(x->x.getSavedRailBaseId()!=0).map(PathData::getSavedRailBaseId).toList();var indices=all.stream().filter(x->x.getSavedRailBaseId()!=0).map(PathData::getStopIndex).toList();require(ids.equals(List.of(a.getId(),b.getId(),a.getId()))&&indices.equals(List.of(0,1,2)),"Repeated station occurrence changed");System.out.println("REPEATED STATION PASS: A(0), B(1), A(2), continuity and orientation valid");
  }
  // A connected rail graph may still have no legal entry/return path.
  static void directionalNoPath()throws Exception{
    for(boolean outbound:List.of(true,false))for(boolean blocked:List.of(true,false)){
      var g=new Graph(TransportMode.TRAIN);var siding=g.siding(at(88),at(118));var platform=g.platform(at(0),at(10));
      boolean allowPlatformToSiding=outbound==blocked;
      long fromPlatform=allowPlatformToSiding?80:0;
      g.connect(at(10),at(88),fromPlatform,80-fromPlatform);
      SavedRailBase<?,?> from=outbound?siding:platform,to=outbound?platform:siding;
      var vanilla=leg(g,from,to,-1,false);var fixed=leg(g,from,to,-1,true);
      require(vanilla.path.isEmpty()==blocked&&fixed.path.isEmpty()==blocked,"Direction constraint must hold with and without repair");
      if(!blocked){continuous(fixed.path);exact(vanilla.path,fixed.path);}
    }
    System.out.println("DIRECTIONAL NO PATH PASS: blocked and valid outbound/return paths preserved");
  }
  public static void run(){
    try {fourNode();oneWay();noPath();equalCostAndOtherMode();turnback();repeated();directionalNoPath();System.out.println("ALL NATIVE START REPAIR REGRESSIONS PASS");}
    catch(Exception e){throw new AssertionError("Native train path repair fixture failed",e);}
  }
  public static void main(String[] args){run();}
}
