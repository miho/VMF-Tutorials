package eu.mihosoft.vmf.tutorial05b.vmfmodel;

import eu.mihosoft.vmf.core.Contains;

interface Track {
    String getTitle();
    int getSeconds();
}

interface Playlist {
    @Contains
    Track[] getTracks();

    Track getCurrentTrack();
}
