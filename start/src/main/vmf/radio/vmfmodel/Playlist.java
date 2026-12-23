package radio.vmfmodel;

import eu.mihosoft.vmf.core.Container;
import eu.mihosoft.vmf.core.Contains;
import eu.mihosoft.vmf.core.Id;
import eu.mihosoft.vmf.core.PortableJournal;
import eu.mihosoft.vmf.core.Length;

interface Playlist {
    @Contains(opposite = "playlist")
    Track[] getTracks();

    Track getCurrentTrack();
}

@PortableJournal
interface Track {
    @Id
    String getId();

    @Length(min = 1)
    String getTitle();

    @Container(opposite = "tracks")
    Playlist getPlaylist();
}
