package game.tokens;

import game.powers.ArrowPower;

/**
 * Represents the ArrowToken, that allows players to pierce enemies
 * @author Clarisse Tandra
 */
public class ArrowToken extends Token{
    /**
     * Constructs an ArrowToken with predefined properties
     */
    public ArrowToken() {
        super("Arrow Token", 'a', 50, "pierce", 100, null, new ArrowPower());
    }


}
