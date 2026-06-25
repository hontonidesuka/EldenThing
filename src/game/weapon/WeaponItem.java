package game.weapon;

import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import edu.monash.fit2099.engine.weapons.Weapon;
import game.action.AttackAction;
import game.attributes.Status;
import game.weapon.weaponart.WeaponArt;

import java.util.Random;

/**
 * Class representing items that can be used as a weapon.
 * Modified by: Jasmine Subroto, Vanshika Gupta
 */
public abstract class WeaponItem extends Item implements Weapon {
    Display display = new Display();
    private final WeaponArt weaponArt;
    private static final float DEFAULT_DAMAGE_MULTIPLIER = 1.0f;
    protected int damage;
    private int hitRate;
    protected final String verb;
    private float damageMultiplier;

    /**
     * Constructor.
     *
     * @param name        name of the item
     * @param displayChar character to use for display when item is on the ground
     * @param damage      amount of damage this weapon does
     * @param verb        verb to use for this weapon, e.g. "hits", "zaps"
     * @param hitRate     the probability/chance to hit the target.
     * @param weaponArt    lifesteal or quick step used by default as a weapon art
     */
    public WeaponItem(String name, char displayChar, int damage, String verb, int hitRate, WeaponArt weaponArt) {
        super(name, displayChar, true);
        this.damage = damage;
        this.verb = verb;
        this.hitRate = hitRate;
        this.damageMultiplier = DEFAULT_DAMAGE_MULTIPLIER;
        this.weaponArt=weaponArt;

    }



    /**
     * Initiates an attack if actor decides to use the weapon against a target checks if it can use a weapon attack first
     * @param attacker the actor who performed the attack
     * @param target   the actor who is the target of the attack
     * @param map      the map on which the attack was executed
     * @return a string representation of the attack
     */
    @Override
    public String attack(Actor attacker, Actor target, GameMap map) {
        Random rand = new Random();
        if (!(rand.nextInt(100) < this.hitRate)) {
            return attacker + " misses " + target + ".";
        }



        if (this.weaponArt != null ){
            this.weaponArt.perform(attacker, target, map);

        }

        target.hurt(Math.round(damage * damageMultiplier));

        return String.format("%s %s %s for %d damage", attacker, verb, target, damage);
    }


    /**
     * Allowable actions weapon item  can execute
     * @param otherActor the other actor
     * @param location the location of the other actor
     * @return Attack Action
     */
    @Override
    public ActionList allowableActions(Actor otherActor, Location location){
        ActionList actionList = new ActionList();
        if (!otherActor.hasCapability(Status.IMMUNE)){
            actionList.add(new AttackAction(otherActor, location.toString(), this));
        }
        return actionList;
    }



}


