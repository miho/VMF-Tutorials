package radio.vmfmodel;

import eu.mihosoft.vmf.core.Container;
import eu.mihosoft.vmf.core.Contains;
import eu.mihosoft.vmf.core.Id;

interface Playlist {
    @Contains(opposite = "playlist")
    Track[] getTracks();

    Track getCurrentTrack();
}

interface Track {
    @Id
    String getId();
    String getTitle();

    @Container(opposite = "tracks")
    Playlist getPlaylist();
}
