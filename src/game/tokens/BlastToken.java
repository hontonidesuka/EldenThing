package game.tokens;

import game.powers.BlastPower;

/**
 * Represents the ArrowToken, that allows players to blast enemies
 * @author Clarisse Tandra
 */
public class BlastToken extends Token {
    /**
     * Constructor for BlastToken
     */
    public BlastToken() {
        super("Blast Token", 'b', 0, "blasts", 100, null, new BlastPower());
    }
}
