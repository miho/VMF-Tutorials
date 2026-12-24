package eu.mihosoft.vmf.tutorial04b;

import eu.mihosoft.vmf.runtime.core.DelegatedBehavior;

public final class Approval implements DelegatedBehavior<Node> {
    private Node caller;

    @Override public void setCaller(Node caller) { this.caller = caller; }

    public boolean hasApproval() {
        return caller.getApprovedBy() != null && !caller.getApprovedBy().isEmpty();
    }
}
