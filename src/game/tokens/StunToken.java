package game.tokens;

import game.powers.StunPower;

/**
 * Represents the ArrowToken, that allows players to stun enemies
 * @author Clarisse Tandra
 */
public class StunToken extends Token {
    /**
     * Constructor for BlastToken
     */
    public StunToken() {
        super("Stun Token", 's', 10, "stuns", 100, null, new StunPower());
    }
}
