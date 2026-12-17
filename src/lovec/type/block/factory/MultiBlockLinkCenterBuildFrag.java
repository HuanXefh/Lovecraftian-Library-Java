package lovec.type.block.factory;

import arc.struct.Seq;
import mindustry.gen.Building;

/**
 * {@code DEDICATION}: Inspired by MultiBlockLib.
 */
public interface MultiBlockLinkCenterBuildFrag {


    boolean getIsLinkCreated();
    void setIsLinkCreated(boolean bool);
    boolean getIsLinkValid();
    void setIsLinkValid(boolean bool);
    Seq<Building> getLinkedBuilds();
    Seq<Building[]> getLinkedProximityMap();
    int getDumpIndex();
    void setDumpIndex(int num);


    void updateLinkedBuilds();
    void updateLinkProximity();


};
