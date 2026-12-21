package planning.vmfmodel;

import eu.mihosoft.vmf.core.Contains;
import eu.mihosoft.vmf.core.Id;

interface Board {
    @Contains Card[] getCards();
}

interface Card {
    @Id String getKey();
    String getTitle();
    String getAssignee();
    boolean isDone();
}
