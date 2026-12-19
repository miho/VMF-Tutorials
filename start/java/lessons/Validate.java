package lessons;

import radio.Track;

public class Validate {
    public static void main(String[] args) {
        var track = Track.newBuilder().withTitle("").build();
        var report = track.vmf().content().validate();
        var issue = report.getIssues().get(0);
        System.out.println(issue.getPath() + " " + issue.getCode());
        track.setTitle("Dusk");
        System.out.println("Issues: " + track.vmf().content().validate().getIssues().size());
    }
}
