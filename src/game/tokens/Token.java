package game.tokens;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;
import game.powers.TokenPower;
import game.weapon.weaponart.WeaponArt;
import game.weapon.WeaponItem;


/**
 * A token class for blueprint for all tokens
 * @author Clarisse Tandra
 */
public abstract class Token extends WeaponItem {

    private TokenPower tokenPower;

    /**
     * Constructor for Token
     *
     * @param name        name of the item
     * @param displayChar character to use for display when item is on the ground
     * @param damage      amount of damage this weapon does
     * @param verb        verb to use for this weapon, e.g. "hits", "zaps"
     * @param hitRate     the probability/chance to hit the target.
     * @param weaponArt   lifesteal or quick step used by default as a weapon art
     */
    public Token(String name, char displayChar, int damage, String verb, int hitRate, WeaponArt weaponArt, TokenPower tokenPower) {
        super(name, displayChar, damage, verb, hitRate, weaponArt);
        this.tokenPower = tokenPower;
    }

    /**
     * To attack enemies and remove item from player after one use
     * @param attacker the actor who performed the attack
     * @param target   the actor who is the target of the attack
     * @param map      the map on which the attack was executed
     * @return
     */
    @Override
    public String attack(Actor attacker, Actor target, GameMap map) {
        tokenPower.applyPower(attacker, map, target);
        attacker.removeItemFromInventory(this);
        return String.format("%s %s %s for %d damage", attacker, verb, target, damage);
    }


}
